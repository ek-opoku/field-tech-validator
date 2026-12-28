import { z } from 'zod';
import { db, type FieldDatabase } from './database';
import {
  schemas,
  tableNames,
  type StoredRecord,
  type TableName,
  type Project,
  type Observation,
  type Operation,
  type Attachment,
} from '../domain/models';
import { canonical, sha256 } from './repository';

export const MAX_BACKUP_BYTES = 50 * 1024 * 1024;
const entrySchema = z
  .object({
    table: z.enum(tableNames as [TableName, ...TableName[]]),
    record: z.record(z.string(), z.unknown()),
    sha256: z.string().regex(/^[a-f0-9]{64}$/),
  })
  .strict();
const manifestSchema = z
  .object({
    format: z.literal('fieldtech-pro-backup'),
    formatVersion: z.literal(1),
    databaseVersion: z.number().int().min(1).max(2),
    exportedAt: z.string().datetime(),
    projectId: z.string().min(1),
    projectName: z.string().min(1),
    encrypted: z.literal(false),
    counts: z.record(z.string(), z.number().int().nonnegative()),
    pendingOperations: z.number().int().nonnegative(),
  })
  .strict();
const envelopeSchema = z
  .object({
    manifest: manifestSchema,
    entries: z.array(entrySchema).max(1_000_000),
    checksum: z.string().regex(/^[a-f0-9]{64}$/),
  })
  .strict();
export type Backup = z.infer<typeof envelopeSchema>;
export type CheckedBackup = {
  manifest: Backup['manifest'];
  records: Array<{ table: TableName; record: StoredRecord }>;
  project: Project;
};

export async function exportBackup(projectId: string, database: FieldDatabase = db) {
  // A consistent read transaction ensures edits in another tab cannot produce half a snapshot.
  const groups = await database.transaction('r', database.tables, async () => {
    const project = await database.projects.get(projectId);
    if (!project) throw new Error('Select a saved project before exporting.');
    return Promise.all(
      tableNames.map(async (table) => ({
        table,
        records: (await database
          .table(table)
          .where('projectId')
          .equals(projectId)
          .toArray()) as StoredRecord[],
      })),
    );
  });
  const project = groups.find((g) => g.table === 'projects')!.records[0] as Project;
  const counts = Object.fromEntries(groups.map((g) => [g.table, g.records.length]));
  const entries: Backup['entries'] = [];
  // Hash outside the IDB transaction: WebCrypto must never let an IDB transaction auto-close mid-write.
  for (const group of groups)
    for (const record of group.records) {
      entries.push({ table: group.table, record, sha256: await sha256(canonical(record)) });
    }
  const manifest: Backup['manifest'] = {
    format: 'fieldtech-pro-backup',
    formatVersion: 1,
    databaseVersion: 2,
    exportedAt: new Date().toISOString(),
    projectId,
    projectName: project.name,
    encrypted: false,
    counts,
    pendingOperations: groups
      .find((g) => g.table === 'operations')!
      .records.filter((r) => (r as Operation).status !== 'acknowledged').length,
  };
  const payload = { manifest, entries };
  const backup = { ...payload, checksum: await sha256(canonical(payload)) };
  const text = JSON.stringify(backup);
  if (new TextEncoder().encode(text).length > MAX_BACKUP_BYTES)
    throw new Error(
      'This project exceeds the 50 MiB foundation backup limit. Nothing was removed. A larger-project backup format is required before importing more data.',
    );
  // Do not export internally inconsistent data as a valid recovery package.
  await validateBackup(text);
  return text;
}

export async function validateBackup(text: string): Promise<CheckedBackup> {
  if (new TextEncoder().encode(text).length > MAX_BACKUP_BYTES)
    throw new Error('Backup is larger than the supported 50 MiB limit.');
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('This is not a valid JSON backup. Select a FieldTech Pro backup file.');
  }
  const parsed = envelopeSchema.safeParse(raw);
  if (!parsed.success)
    throw new Error(
      'This backup has an unsupported version or invalid structure. Keep the original file and use a compatible FieldTech Pro version.',
    );
  const { manifest, entries, checksum } = parsed.data;
  if ((await sha256(canonical({ manifest, entries }))) !== checksum)
    throw new Error('Backup checksum does not match. This file may be incomplete or modified.');
  const records: CheckedBackup['records'] = [];
  const seen = new Set<string>();
  for (const entry of entries) {
    if ((await sha256(canonical(entry.record))) !== entry.sha256)
      throw new Error('A backup record failed its integrity check.');
    const value = { ...entry.record };
    if (manifest.databaseVersion === 1 && entry.table === 'drafts') {
      value.revision ??= 1;
      value.updatedAt ??= value.createdAt;
    }
    const record = schemas[entry.table].parse(value) as StoredRecord;
    if (record.projectId !== manifest.projectId)
      throw new Error('Backup contains data from another project.');
    const key = `${entry.table}:${record.id}`;
    if (seen.has(key)) throw new Error('Backup contains duplicate record identities.');
    seen.add(key);
    records.push({ table: entry.table, record });
  }
  for (const table of tableNames)
    if (manifest.counts[table] !== records.filter((r) => r.table === table).length)
      throw new Error(`Backup count mismatch for ${table}.`);
  if (Object.keys(manifest.counts).some((k) => !tableNames.includes(k as TableName)))
    throw new Error('Backup contains unknown table counts.');
  const projects = records.filter((r) => r.table === 'projects');
  if (projects.length !== 1 || projects[0].record.id !== manifest.projectId)
    throw new Error('Backup must contain exactly its own project.');
  const project = projects[0].record as Project;
  if (project.name !== manifest.projectName)
    throw new Error('Backup project name does not match its manifest.');
  const byTable = (table: TableName) =>
    new Map(records.filter((r) => r.table === table).map((r) => [r.record.id, r.record]));
  const locations = byTable('locations'),
    observations = byTable('observations'),
    operations = byTable('operations'),
    datasets = byTable('datasets'),
    imports = byTable('imports');
  const sourceIds = records
    .filter((r) => r.table === 'locations')
    .map((r) => (r.record as z.infer<typeof schemas.locations>).sourceSiteId);
  if (new Set(sourceIds).size !== sourceIds.length)
    throw new Error('Backup contains duplicate location identifiers.');
  if (project.activeDatasetVersionId && !datasets.has(project.activeDatasetVersionId))
    throw new Error('Active baseline is missing from backup.');
  const queuedEntities = new Set([...operations.values()].map((r) => (r as Operation).entityId));
  const auditedEntities = new Set(
    records
      .filter((r) => r.table === 'auditEvents')
      .map((r) => (r.record as z.infer<typeof schemas.auditEvents>).entityId),
  );
  for (const { table, record } of records) {
    if (table === 'observations') {
      const observation = record as Observation;
      if (
        !locations.has(observation.locationId) ||
        (observation.datasetVersionId && !datasets.has(observation.datasetVersionId))
      )
        throw new Error('A measurement references missing data.');
      if (
        observation.sourceKind !== 'historical_import' &&
        (!queuedEntities.has(observation.id) || !auditedEntities.has(observation.id))
      )
        throw new Error('A field measurement is missing its operation or audit evidence.');
    }
    if (table === 'datasets' && !imports.has((record as z.infer<typeof schemas.datasets>).importId))
      throw new Error('Baseline import receipt is missing.');
    if (table === 'operations') {
      const operation = record as Operation;
      if (
        canonical(observations.get(operation.entityId)) !== canonical(operation.payload) ||
        operation.payload.projectId !== manifest.projectId ||
        (await sha256(canonical(operation.payload))) !== operation.payloadDigest
      )
        throw new Error('A queued operation does not match its measurement.');
    }
    if (
      table === 'auditEvents' &&
      !observations.has((record as z.infer<typeof schemas.auditEvents>).entityId)
    )
      throw new Error('An audit event references a missing measurement.');
    if (
      table === 'receipts' &&
      !operations.has((record as z.infer<typeof schemas.receipts>).operationId)
    )
      throw new Error('A sync receipt references a missing operation.');
    if (table === 'attachments') {
      const attachment = record as Attachment;
      if (!observations.has(attachment.entityId))
        throw new Error('An attachment references a missing measurement.');
      let bytes: Uint8Array;
      try {
        bytes = Uint8Array.from(atob(attachment.base64), (c) => c.charCodeAt(0));
      } catch {
        throw new Error('Attachment encoding is invalid.');
      }
      if (bytes.length !== attachment.byteLength || (await sha256(bytes)) !== attachment.sha256)
        throw new Error('Attachment content failed its integrity check.');
    }
  }
  if (
    manifest.pendingOperations !==
    [...operations.values()].filter((r) => (r as Operation).status !== 'acknowledged').length
  )
    throw new Error('Pending operation count does not reconcile.');
  return { manifest, records, project };
}

export async function restoreBackup(text: string, database: FieldDatabase = db) {
  // Always revalidate the actual bytes at activation; a UI preview is not a trust boundary.
  const backup = await validateBackup(text);
  if (!__PRACTICE_ENABLED__ || backup.project.mode !== 'practice')
    throw new Error(
      'Cloud project restore requires online authorization and server receipt reconciliation in Stage 5. This file can be inspected, but cannot be activated here.',
    );
  await database.transaction('rw', database.tables, async () => {
    for (const { table, record } of backup.records) {
      const existing = await database.table(table).get(record.id);
      if (existing && canonical(existing) !== canonical(record))
        throw new Error(
          'A saved record has changed since this backup. Restore was cancelled to protect newer work.',
        );
      if (!existing) await database.table(table).add(record);
    }
  });
  return backup.project.id;
}
