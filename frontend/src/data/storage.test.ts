import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import Dexie from 'dexie';
import { FieldDatabase, STORE_V1 } from './database';
import {
  activateDataset,
  canonical,
  createPracticeProject,
  saveDraft,
  saveObservation,
  sha256,
  storageError,
} from './repository';
import { exportBackup, restoreBackup, validateBackup } from './backup';
import { baseRecord, type Observation } from '../domain/models';

let db: FieldDatabase;
beforeEach(() => {
  db = new FieldDatabase(`test-${crypto.randomUUID()}`);
});
afterEach(async () => {
  await db.delete();
});
async function fixture() {
  const id = await createPracticeProject(db);
  const location = (await db.locations.where('projectId').equals(id).first())!;
  const observation: Observation = {
    ...baseRecord(id),
    locationId: location.id,
    parameterId: 'ph',
    value: 7.2,
    originalValue: '7.2',
    unit: 'pH',
    observedDate: '2026-10-09',
    observedAt: null,
    timePrecision: 'date',
    qualifier: 'exact',
    detectionLimit: null,
    provenance: 'unknown',
    sourceKind: 'field_manual',
    qaStatus: 'unreviewed',
    datasetVersionId: null,
  };
  return { id, observation };
}
describe('durable transactions', () => {
  it('keeps a result, outbox entry and audit together after reopening', async () => {
    const { id, observation } = await fixture();
    await saveObservation(observation, db);
    db.close();
    await db.open();
    expect(await db.observations.get(observation.id)).toEqual(observation);
    expect(await db.operations.get(observation.id)).toMatchObject({
      projectId: id,
      status: 'pending',
      payload: observation,
    });
    expect(await db.auditEvents.where('entityId').equals(observation.id).count()).toBe(1);
  });
  it('rolls back the measurement if outbox persistence runs out of space', async () => {
    const { observation } = await fixture();
    const fail = () => {
      throw new DOMException('disk full', 'QuotaExceededError');
    };
    db.operations.hook('creating', fail);
    await expect(saveObservation(observation, db)).rejects.toThrow();
    db.operations.hook('creating').unsubscribe(fail);
    expect(await db.observations.count()).toBe(0);
    expect(await db.auditEvents.count()).toBe(0);
    await saveObservation(observation, db);
    expect(await db.observations.count()).toBe(1);
  });
  it('rejects a cross-project location without any write', async () => {
    const { observation } = await fixture();
    const otherId = await createPracticeProject(db);
    await expect(saveObservation({ ...observation, projectId: otherId }, db)).rejects.toThrow(
      'does not belong',
    );
    expect(await db.operations.count()).toBe(0);
  });
  it('rejects duplicate result IDs without duplicating the outbox', async () => {
    const { observation } = await fixture();
    await saveObservation(observation, db);
    await expect(saveObservation(observation, db)).rejects.toThrow();
    expect(await db.operations.count()).toBe(1);
    expect(await db.auditEvents.count()).toBe(1);
  });
  it('uses revisions to reject stale edits from another database connection', async () => {
    const { id } = await fixture();
    const other = new FieldDatabase(db.name);
    try {
      await saveDraft(id, 'first tab', 0, db);
      await expect(saveDraft(id, 'stale second tab', 0, other)).rejects.toThrow('another tab');
      expect((await db.drafts.get(`note:${id}`))?.text).toBe('first tab');
      await saveDraft(id, 'reviewed edit', 1, other);
      expect((await db.drafts.get(`note:${id}`))?.revision).toBe(2);
    } finally {
      other.close();
    }
  });
  it('activates a staged baseline atomically without removing field work', async () => {
    const { id, observation } = await fixture();
    await saveObservation(observation, db);
    const importId = crypto.randomUUID(),
      datasetId = crypto.randomUUID();
    await db.imports.add({
      ...baseRecord(id, importId),
      fileName: 'fixture.csv',
      fileSha256: '0'.repeat(64),
      status: 'validated',
      acceptedCount: 0,
    });
    await db.datasets.add({
      ...baseRecord(id, datasetId),
      importId,
      status: 'staging',
      serverReceiptId: null,
    });
    await expect(activateDataset(id, datasetId, 99, db)).rejects.toThrow('changed');
    expect((await db.datasets.get(datasetId))?.status).toBe('staging');
    await activateDataset(id, datasetId, 1, db);
    expect((await db.projects.get(id))?.activeDatasetVersionId).toBe(datasetId);
    expect((await db.imports.get(importId))?.status).toBe('committed');
    expect(await db.observations.count()).toBe(1);
    expect(await db.operations.count()).toBe(1);
  });
});
describe('schema migrations', () => {
  it('migrates a v1 draft without changing its text or ID', async () => {
    const old = new Dexie(db.name);
    old.version(1).stores(STORE_V1);
    await old.table('drafts').add({
      id: 'old-note',
      projectId: 'p',
      text: 'keep this',
      schemaVersion: 1,
      createdAt: '2026-01-01T00:00:00Z',
    });
    old.close();
    await db.open();
    expect(await db.drafts.get('old-note')).toMatchObject({
      text: 'keep this',
      revision: 1,
      updatedAt: '2026-01-01T00:00:00Z',
    });
  });
  it('rolls back an interrupted upgrade and can reopen with the previous version', async () => {
    const { id } = await fixture();
    await saveDraft(id, 'original', 0, db);
    db.close();
    const broken = new Dexie(db.name);
    broken.version(2).stores(STORE_V1);
    broken
      .version(3)
      .stores({ drafts: 'id,projectId,text' })
      .upgrade(async (tx) => {
        await tx.table('drafts').toCollection().modify({ text: 'wrong' });
        throw new Error('interrupted migration');
      });
    await expect(broken.open()).rejects.toThrow('interrupted migration');
    broken.close();
    await db.open();
    expect((await db.drafts.get(`note:${id}`))?.text).toBe('original');
  });
});
describe('backup and recovery', () => {
  it('restores identities, pending operations, notes and attachment bytes into an empty database', async () => {
    const { id, observation } = await fixture();
    await saveObservation(observation, db);
    await saveDraft(id, 'recover me', 0, db);
    const bytes = new TextEncoder().encode('synthetic attachment');
    await db.attachments.add({
      ...baseRecord(id),
      entityId: observation.id,
      mediaType: 'text/plain',
      byteLength: bytes.length,
      sha256: await sha256(bytes),
      base64: btoa('synthetic attachment'),
    });
    const backup = await exportBackup(id, db);
    const target = new FieldDatabase(`restore-${crypto.randomUUID()}`);
    try {
      await restoreBackup(backup, target);
      await restoreBackup(backup, target);
      expect(await target.observations.toArray()).toEqual(await db.observations.toArray());
      expect(await target.attachments.toArray()).toEqual(await db.attachments.toArray());
      expect(await target.operations.toArray()).toEqual(await db.operations.toArray());
      expect((await target.drafts.get(`note:${id}`))?.text).toBe('recover me');
    } finally {
      await target.delete();
    }
  });
  it('rejects corrupt and future-format backups without changing saved data', async () => {
    const { id } = await fixture();
    const text = await exportBackup(id, db);
    await expect(
      restoreBackup(text.replace('Practice field project', 'Changed name'), db),
    ).rejects.toThrow('checksum');
    const future = JSON.parse(text);
    future.manifest.formatVersion = 99;
    await expect(validateBackup(JSON.stringify(future))).rejects.toThrow('unsupported');
    expect(await db.projects.count()).toBe(1);
  });
  it('cancels all restore additions if a later record conflicts with newer work', async () => {
    const { id, observation } = await fixture();
    await saveObservation(observation, db);
    await saveDraft(id, 'old', 0, db);
    const text = await exportBackup(id, db);
    await saveDraft(id, 'newer', 1, db);
    await db.observations.delete(observation.id);
    await expect(restoreBackup(text, db)).rejects.toThrow('newer work');
    expect(await db.observations.count()).toBe(0);
    expect((await db.drafts.get(`note:${id}`))?.text).toBe('newer');
  });
  it('rejects forged cross-project records even if their checksums are recomputed', async () => {
    const { id } = await fixture();
    const payload = JSON.parse(await exportBackup(id, db));
    const entry = payload.entries.find((e: { table: string }) => e.table === 'locations');
    entry.record.projectId = 'another-project';
    entry.sha256 = await sha256(canonical(entry.record));
    payload.checksum = await sha256(
      canonical({ manifest: payload.manifest, entries: payload.entries }),
    );
    await expect(validateBackup(JSON.stringify(payload))).rejects.toThrow('another project');
  });
  it('detects missing attachment bytes even when package hashes match', async () => {
    const { id, observation } = await fixture();
    await saveObservation(observation, db);
    await db.attachments.add({
      ...baseRecord(id),
      entityId: observation.id,
      mediaType: 'text/plain',
      byteLength: 10,
      sha256: '0'.repeat(64),
      base64: btoa('bad'),
    });
    await expect(exportBackup(id, db)).rejects.toThrow('Attachment content');
  });
  it('provides actionable storage-denial and quota messages', () => {
    expect(storageError(new DOMException('', 'QuotaExceededError'))).toContain(
      'Nothing from this save was committed',
    );
    expect(storageError(new DOMException('', 'SecurityError'))).toContain('Allow site storage');
  });
  it('migrates an older backup draft only after verifying its original checksum', async () => {
    const { id } = await fixture();
    await saveDraft(id, 'legacy note', 0, db);
    const backup = JSON.parse(await exportBackup(id, db));
    backup.manifest.databaseVersion = 1;
    const entry = backup.entries.find((r: { table: string }) => r.table === 'drafts');
    delete entry.record.revision;
    delete entry.record.updatedAt;
    entry.sha256 = await sha256(canonical(entry.record));
    backup.checksum = await sha256(
      canonical({ manifest: backup.manifest, entries: backup.entries }),
    );
    const checked = await validateBackup(JSON.stringify(backup));
    expect(checked.records.find((r) => r.table === 'drafts')?.record).toMatchObject({
      revision: 1,
      text: 'legacy note',
    });
  });
  it('refuses a field record backup with missing pending operation evidence', async () => {
    const { id, observation } = await fixture();
    await saveObservation(observation, db);
    await db.operations.clear();
    await expect(exportBackup(id, db)).rejects.toThrow('missing its operation');
  });
});
