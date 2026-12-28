import { type FieldDatabase, db } from './database';
import { baseRecord, draftSchema, observationSchema, type Observation } from '../domain/models';

export function storageError(error: unknown): string {
  const name = error instanceof Error ? error.name : '';
  if (name === 'QuotaExceededError' || String(error).includes('QuotaExceeded'))
    return 'Device storage is full. Nothing from this save was committed. Free space outside FieldTech Pro, then try again. Keep your existing project data.';
  if (name === 'VersionError' || name === 'DatabaseClosedError')
    return 'Another app version is using this storage. Close other FieldTech Pro tabs and reload. Your saved data has not been reset.';
  if (name === 'SecurityError' || name === 'InvalidStateError')
    return 'This browser is blocking local storage. Allow site storage or use a normal browser window, then reload. No data was saved.';
  return error instanceof Error
    ? error.message
    : 'The operation could not finish. Your existing saved data has not been reset.';
}

export async function sha256(text: string | Uint8Array) {
  const bytes = typeof text === 'string' ? new TextEncoder().encode(text) : text;
  const digest = await crypto.subtle.digest('SHA-256', new Uint8Array(bytes));
  return Array.from(new Uint8Array(digest), (v) => v.toString(16).padStart(2, '0')).join('');
}
export function canonical(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  const obj = value as Record<string, unknown>;
  return `{${Object.keys(obj)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonical(obj[k])}`)
    .join(',')}}`;
}

export async function createPracticeProject(database: FieldDatabase = db) {
  if (!__PRACTICE_ENABLED__)
    throw new Error(
      'Practice projects are disabled in this build. Cloud initialization will be available in Stage 5.',
    );
  const id = crypto.randomUUID();
  await database.transaction('rw', database.projects, database.locations, async () => {
    await database.projects.add({
      ...baseRecord(id, id),
      name: 'Practice field project',
      timezone: 'America/Denver',
      mode: 'practice',
      setupState: 'ready',
      activeDatasetVersionId: null,
      cloudProjectId: null,
      serverReceiptId: null,
    });
    await database.locations.add({
      ...baseRecord(id),
      sourceSiteId: 'PRACTICE-001',
      name: 'Practice location · synthetic',
      latitude: null,
      longitude: null,
    });
  });
  return id;
}

export async function saveDraft(
  projectId: string,
  text: string,
  expectedRevision: number,
  database: FieldDatabase = db,
) {
  return database.transaction('rw', database.projects, database.drafts, async () => {
    if (!(await database.projects.get(projectId)))
      throw new Error('Project no longer exists. Reopen the project before saving.');
    const id = `note:${projectId}`;
    const previous = await database.drafts.get(id);
    if ((previous?.revision ?? 0) !== expectedRevision)
      throw new Error(
        'This note changed in another tab. Reload the saved note before editing again. Your text is still here to copy.',
      );
    const draft = draftSchema.parse({
      ...baseRecord(projectId, id),
      createdAt: previous?.createdAt ?? new Date().toISOString(),
      text,
      revision: expectedRevision + 1,
      updatedAt: new Date().toISOString(),
    });
    await database.drafts.put(draft);
    return draft;
  });
}

// Stage 5 supplies authenticated authorization. Until then only the isolated practice adapter may write.
export async function saveObservation(input: Observation, database: FieldDatabase = db) {
  const observation = observationSchema.parse(input);
  const payloadDigest = await sha256(canonical(observation));
  return database.transaction(
    'rw',
    database.projects,
    database.locations,
    database.observations,
    database.operations,
    database.auditEvents,
    async () => {
      const project = await database.projects.get(observation.projectId);
      if (!project || project.mode !== 'practice' || !__PRACTICE_ENABLED__)
        throw new Error(
          'Cloud field capture is not connected yet. Use a practice project for storage checks.',
        );
      const location = await database.locations.get(observation.locationId);
      if (!location || location.projectId !== project.id)
        throw new Error('Location does not belong to this project.');
      if (observation.datasetVersionId !== null)
        throw new Error('Field saves cannot modify an imported baseline.');
      await database.observations.add(observation);
      await database.operations.add({
        ...baseRecord(project.id, observation.id),
        entityId: observation.id,
        kind: 'observation.create',
        status: 'pending',
        payload: observation,
        payloadDigest,
      });
      await database.auditEvents.add({
        ...baseRecord(project.id),
        entityId: observation.id,
        action: 'observation.created',
        actorId: 'practice-user',
      });
      return observation.id;
    },
  );
}

export async function savePracticeRecord(projectId: string) {
  const location = await db.locations.where('projectId').equals(projectId).first();
  if (!location) throw new Error('No practice location is available.');
  const now = new Date().toISOString();
  return saveObservation({
    ...baseRecord(projectId),
    locationId: location.id,
    parameterId: 'ph',
    value: 7.2,
    originalValue: '7.2',
    unit: 'pH',
    observedDate: now.slice(0, 10),
    observedAt: now,
    timePrecision: 'instant',
    qualifier: 'exact',
    detectionLimit: null,
    provenance: 'unknown',
    sourceKind: 'field_manual',
    qaStatus: 'unreviewed',
    datasetVersionId: null,
  });
}

// Import parsing/publishing is Stage 3/5. This transaction is the local activation boundary.
export async function activateDataset(
  projectId: string,
  datasetId: string,
  expectedRevision: number,
  database: FieldDatabase = db,
) {
  return database.transaction(
    'rw',
    database.projects,
    database.datasets,
    database.imports,
    async () => {
      const project = await database.projects.get(projectId);
      if (!project || project.revision !== expectedRevision)
        throw new Error(
          'Project changed during import. Review the active baseline before retrying.',
        );
      if (project.mode !== 'practice' || !__PRACTICE_ENABLED__)
        throw new Error(
          'Cloud baseline activation requires the Stage 5 publication receipt service.',
        );
      const dataset = await database.datasets.get(datasetId);
      if (!dataset || dataset.projectId !== projectId || dataset.status !== 'staging')
        throw new Error('Import staging version is not available.');
      const imported = await database.imports.get(dataset.importId);
      if (!imported || imported.projectId !== projectId || imported.status !== 'validated')
        throw new Error('Import must be validated before activation.');
      if (project.activeDatasetVersionId)
        await database.datasets.update(project.activeDatasetVersionId, { status: 'archived' });
      await database.datasets.update(datasetId, { status: 'active' });
      await database.imports.update(imported.id, { status: 'committed' });
      await database.projects.update(projectId, {
        activeDatasetVersionId: datasetId,
        revision: project.revision + 1,
      });
    },
  );
}

export async function inspectStorage() {
  if (!navigator.storage?.estimate)
    return { usage: null, quota: null, persistent: false, supported: false };
  const [estimate, persistent] = await Promise.all([
    navigator.storage.estimate(),
    navigator.storage.persisted?.() ?? false,
  ]);
  return {
    usage: estimate.usage ?? null,
    quota: estimate.quota ?? null,
    persistent,
    supported: true,
  };
}
export async function requestPersistence() {
  if (!navigator.storage?.persist) return false;
  return navigator.storage.persist();
}

// Version-free, read-only rescue path when the application cannot open a newer/failed schema.
export function exportRawRecovery(databaseName = 'fieldtech-pro'): Promise<string> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName);
    request.onupgradeneeded = () => {
      request.transaction?.abort();
      reject(new Error('No existing database is available to recover.'));
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const connection = request.result;
      const stores = Array.from(connection.objectStoreNames);
      if (!stores.length) {
        connection.close();
        reject(new Error('No saved records were found.'));
        return;
      }
      const snapshot: Record<string, unknown[]> = {};
      const transaction = connection.transaction(stores, 'readonly');
      for (const name of stores) {
        const read = transaction.objectStore(name).getAll();
        read.onsuccess = () => {
          snapshot[name] = read.result;
        };
      }
      transaction.oncomplete = () => {
        const version = connection.version;
        connection.close();
        resolve(
          JSON.stringify({
            format: 'fieldtech-pro-raw-recovery',
            databaseVersion: version,
            exportedAt: new Date().toISOString(),
            encrypted: false,
            note: 'Recovery evidence only. Requires review and conversion before normal restore.',
            stores: snapshot,
          }),
        );
      };
      transaction.onerror = () => {
        connection.close();
        reject(transaction.error);
      };
      transaction.onabort = () => {
        connection.close();
        reject(transaction.error ?? new Error('Recovery export was interrupted.'));
      };
    };
  });
}
