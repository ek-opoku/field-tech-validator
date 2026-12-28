import { z } from 'zod';

const id = z.string().min(1).max(200);
const time = z.string().datetime({ offset: true });
const base = {
  id,
  projectId: id,
  schemaVersion: z.literal(1),
  revision: z.number().int().positive(),
  createdAt: time,
};
export const projectSchema = z
  .object({
    ...base,
    name: z.string().trim().min(1).max(120),
    timezone: z.string().min(1),
    mode: z.enum(['practice', 'cloud']),
    setupState: z.enum(['new', 'provisioning', 'ready', 'needs_attention']),
    activeDatasetVersionId: id.nullable(),
    cloudProjectId: id.nullable(),
    serverReceiptId: id.nullable(),
  })
  .strict();
export const locationSchema = z
  .object({
    ...base,
    sourceSiteId: id,
    name: z.string().max(200),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
  })
  .strict()
  .refine((x) => (x.latitude === null) === (x.longitude === null), 'Coordinates must be a pair');
export const observationSchema = z
  .object({
    ...base,
    locationId: id,
    parameterId: z.string().min(1),
    value: z.number().finite().nullable(),
    originalValue: z.string().max(200),
    unit: z.string().min(1),
    observedDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    observedAt: time.nullable(),
    timePrecision: z.enum(['date', 'instant']),
    qualifier: z.enum(['exact', 'lt', 'gt', 'non_detect']),
    detectionLimit: z.number().finite().nullable(),
    provenance: z.enum(['measured', 'imputed', 'unknown']),
    sourceKind: z.enum([
      'historical_import',
      'field_manual',
      'instrument',
      'provider_telemetry',
      'calibration',
    ]),
    qaStatus: z.literal('unreviewed'),
    datasetVersionId: id.nullable(),
  })
  .strict();
export const draftSchema = z
  .object({ ...base, text: z.string().max(10000), updatedAt: time })
  .strict();
export const operationSchema = z
  .object({
    ...base,
    entityId: id,
    kind: z.literal('observation.create'),
    status: z.enum(['pending', 'acknowledged', 'rejected', 'conflict']),
    payload: observationSchema,
    payloadDigest: z.string().regex(/^[a-f0-9]{64}$/),
  })
  .strict();
export const auditSchema = z
  .object({ ...base, entityId: id, action: z.literal('observation.created'), actorId: id })
  .strict();
export const datasetSchema = z
  .object({
    ...base,
    status: z.enum(['staging', 'active', 'archived']),
    importId: id,
    serverReceiptId: id.nullable(),
  })
  .strict();
export const importSchema = z
  .object({
    ...base,
    fileName: z.string().max(255),
    fileSha256: z.string().regex(/^[a-f0-9]{64}$/),
    status: z.enum(['staging', 'validated', 'committed', 'failed']),
    acceptedCount: z.number().int().nonnegative(),
  })
  .strict();
export const attachmentSchema = z
  .object({
    ...base,
    entityId: id,
    mediaType: z.string().max(100),
    byteLength: z
      .number()
      .int()
      .nonnegative()
      .max(10 * 1024 * 1024),
    sha256: z.string().regex(/^[a-f0-9]{64}$/),
    base64: z.string().max(14 * 1024 * 1024),
  })
  .strict();
export const receiptSchema = z
  .object({ ...base, operationId: id, serverReceiptId: id, receivedAt: time })
  .strict();
export const schemas = {
  projects: projectSchema,
  locations: locationSchema,
  observations: observationSchema,
  drafts: draftSchema,
  operations: operationSchema,
  auditEvents: auditSchema,
  datasets: datasetSchema,
  imports: importSchema,
  attachments: attachmentSchema,
  receipts: receiptSchema,
};
export const tableNames = Object.keys(schemas) as Array<keyof typeof schemas>;
export type TableName = keyof typeof schemas;
export type Project = z.infer<typeof projectSchema>;
export type Location = z.infer<typeof locationSchema>;
export type Observation = z.infer<typeof observationSchema>;
export type Draft = z.infer<typeof draftSchema>;
export type Operation = z.infer<typeof operationSchema>;
export type AuditEvent = z.infer<typeof auditSchema>;
export type Dataset = z.infer<typeof datasetSchema>;
export type ImportBatch = z.infer<typeof importSchema>;
export type Attachment = z.infer<typeof attachmentSchema>;
export type Receipt = z.infer<typeof receiptSchema>;
export type StoredRecord = z.infer<(typeof schemas)[TableName]>;
export function baseRecord(projectId: string, recordId: string = crypto.randomUUID()) {
  return {
    id: recordId,
    projectId,
    schemaVersion: 1 as const,
    revision: 1,
    createdAt: new Date().toISOString(),
  };
}
