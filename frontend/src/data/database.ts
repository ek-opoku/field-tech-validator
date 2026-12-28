import Dexie, { type Table } from 'dexie';
import type {
  Project,
  Location,
  Observation,
  Draft,
  Operation,
  AuditEvent,
  Dataset,
  ImportBatch,
  Attachment,
  Receipt,
} from '../domain/models';

export const STORE_V1 = {
  projects: 'id,projectId,name',
  locations: 'id,projectId,&[projectId+sourceSiteId]',
  observations: 'id,projectId,[projectId+locationId+parameterId+observedDate],datasetVersionId',
  drafts: 'id,projectId',
  operations: 'id,projectId,[projectId+status],entityId',
  auditEvents: 'id,projectId,entityId',
  datasets: 'id,projectId,status',
  imports: 'id,projectId,status',
  attachments: 'id,projectId,entityId',
  receipts: 'id,projectId,&[projectId+operationId]',
};
export class FieldDatabase extends Dexie {
  projects!: Table<Project, string>;
  locations!: Table<Location, string>;
  observations!: Table<Observation, string>;
  drafts!: Table<Draft, string>;
  operations!: Table<Operation, string>;
  auditEvents!: Table<AuditEvent, string>;
  datasets!: Table<Dataset, string>;
  imports!: Table<ImportBatch, string>;
  attachments!: Table<Attachment, string>;
  receipts!: Table<Receipt, string>;
  constructor(name = 'fieldtech-pro') {
    super(name);
    this.version(1).stores(STORE_V1);
    this.version(2)
      .stores({ drafts: 'id,projectId,updatedAt' })
      .upgrade((tx) =>
        tx
          .table('drafts')
          .toCollection()
          .modify((draft) => {
            draft.revision ??= 1;
            draft.updatedAt ??= draft.createdAt;
          }),
      );
    this.on('versionchange', () => {
      this.close();
      if (typeof window !== 'undefined')
        window.dispatchEvent(new Event('fieldtech:database-updated'));
    });
    this.on('blocked', () => {
      if (typeof window !== 'undefined')
        window.dispatchEvent(new Event('fieldtech:database-blocked'));
    });
  }
}
export const db = new FieldDatabase();
