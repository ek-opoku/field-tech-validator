# Phase 2 architecture decisions

Decision date: 2026-10-09. Scope: Stage 1 design; implementation requires subsequent stage approval.

## ADR 01 Browser application and migration

Select React with TypeScript, Vite, and React Router for a client-rendered application in `frontend/`. A Python server must not be required to render field forms or save a measurement. This application has a separate Python API and explicit offline storage, so a static client build is a deliberate choice. React describes Vite as an available from-scratch build option while noting that routing and data-fetching decisions remain the application's responsibility. [React guidance](https://react.dev/learn/creating-a-react-app), [Vite guide](https://vite.dev/guide/).

Select Vitest for domain/unit checks and Playwright for real-browser persistence/offline workflows; backend verification uses pytest. Pin compatible, non-prerelease versions and record runtime requirements in lockfiles during Stage 2/5 scaffolding. Stage 1 does not invent installed version numbers.

Keep the existing Streamlit entry points intact during migration. Do not modify CSV files in place. Extract useful behavior with explicit tests rather than importing Streamlit page modules into the new API. Proposed boundaries:

```text
frontend/src/app/                  navigation, setup, project context
frontend/src/domain/               types, rules, parameter mapping
frontend/src/data/                 Dexie schema, repositories, migrations
frontend/src/features/             setup, history, trips, capture, review
frontend/src/workers/              bounded import parsing and normalization
frontend/src/sync/                 durable operations and receipt handling
frontend/src/sw.ts                 application cache and capability-aware sync
backend/app/                      FastAPI, authorization, repositories, jobs
contracts/                        versioned portable schemas and vocabulary
docs/phase2/                       decisions and acceptance records
tests/fixtures/phase2/             synthetic importer and recovery examples
```

No new application folders beyond documentation/contracts/fixtures are necessary in Stage 1.

## ADR 02 Local storage is the field source of truth

Select Dexie over IndexedDB. Its transaction and schema APIs will be wrapped in application repositories; React components do not write tables directly. Its documented live-query mechanism supports UI updates following writes from tabs/workers. [Dexie React documentation](https://dexie.org/docs/Tutorial/React).

Every entity carries `projectId`; repositories require it and reject cross-project references. Use compound indexes including project, dataset version, site, parameter, and date as appropriate. Reserve separate stores for projects, dataset versions, imports, raw-source metadata, locations/location versions, results, trips, visits, drafts, attachments, operations, receipts, audit events, rule sets, instruments, reviews, samples, and custody events. Stages add stores through explicit versioned migrations; do not populate placeholder sensitive records.

Imported baseline results are immutable and tagged with `datasetVersionId`. Field results are separate records that cannot be removed by changing that pointer. Results link to stable locations; dataset versions carry source-specific location attributes. Promoting a new coordinate for a site requires a conflict decision and must not change recorded visit coordinates.

A confirmed field save atomically inserts the result, its audit event, and its pending operation. A cloud-backed project retains these operations while offline. “Saved locally” means the transaction committed. A sync badge is a separate state.

Large imports use chunked writes into an invisible staging version. Final activation is a short transaction that verifies the staging summary, updates the active version, commits the import receipt, and sets project setup state. No giant long-lived transaction spans UI input or parsing. Cancellation/restart leaves the previous pointer valid; abandoned staging data is recoverable or explicitly cleaned up. Enforce one active import per project across tabs; finalization checks the project's expected revision.

Request persistent storage after meaningful setup, inspect storage estimates, and handle refusal without pretending storage is guaranteed. Persistence grants are browser-controlled. Show quotas and backup actions; never delete pending field data to reclaim cache space. [Storage persistence](https://developer.mozilla.org/en-US/docs/Web/API/StorageManager/persist).

## ADR 03 Offline shell and updates

Select Workbox with the Vite PWA plugin's `injectManifest` strategy so the app owns service-worker routing and eventual synchronization. Precache same-origin shell/assets; do not indiscriminately cache authenticated API responses or external maps. Workbox precaching supports revisioned installation and cache updates. [Workbox precaching](https://developer.chrome.com/docs/workbox/modules/workbox-precaching), [injectManifest](https://vite-pwa-org.netlify.app/guide/inject-manifest).

Only advertise offline readiness after required shell assets and project/trip resources are present. Per the user's confirmed scope, initialization requires online identity, project creation, cloud configuration, initial baseline publication, and a durable server receipt. After initialization and preparation, field work uses local data. Interrupted initialization may retain a local staged import, but cannot label the project ready. Keep fonts and core icons local.

Prompt before activating an update during active capture. Save drafts first, close incompatible database clients, and upgrade through tested migrations. Retain an export/recovery route if migration fails; never “fix” errors by deleting the database. Foreground/manual synchronization remains available independently of background API support.

## ADR 04 Shared backend and deployment

Select FastAPI and Pydantic for the versioned Python API, PostgreSQL for the shared relational store, SQLAlchemy/Alembic for persistence/migrations, and private S3-compatible attachment storage. Existing Python reporting/analytics can be adapted behind service interfaces. [FastAPI documentation](https://fastapi.tiangolo.com/).

Serve static UI and `/api/v1` behind one HTTPS origin. Use containerized development/test services and a managed production database once an operator is selected. Local development can use localhost; a phone connecting to a computer needs an appropriate secure deployment. No public development-server exposure is assumed.

Run connector/report/submission jobs in a separate worker with persistent jobs, retry counts, and idempotency keys. Start with database-backed job records; introduce a message broker only if load requires it. Do not run long-lived work in an HTTP handler or Streamlit refresh loop.

Backups: proposed daily encrypted server backups, 30-day backup retention, target recovery point at most 24 hours and restore within four hours; demonstrate before release. These are operational targets subject to the selected hosting service. Business-record retention is separately owned by the project administrator: no automatic data destruction is enabled by default.

## ADR 05 Identity, project access, and offline behavior

All production projects are cloud-backed and initialized online. Use an OpenID Connect provider through the API/backend session layer; authorization-code flow with PKCE and server-managed tokens. Use secure HttpOnly SameSite cookies for browser sessions, CSRF protection for mutation routes, and explicit origin checks. Do not store provider credentials or bearer refresh tokens in IndexedDB. [OAuth security guidance](https://www.rfc-editor.org/rfc/rfc9700.html).

| Role | Permitted scope |
|---|---|
| Technician | Prepare assigned projects, capture records, submit for review, view authorized history; cannot silently replace shared baselines or approve own results. |
| Reviewer | Review/correct within assigned projects, approve results where separation rules allow, manage reviewed SOP/rule versions. |
| Administrator | Manage membership, shared imports and retention/settings; scientific approval still requires reviewer permission. |

Every shared API operation verifies project membership and role; add database row security as defense in depth using a non-owner application role. Test isolation with two organizations/projects. PostgreSQL documents that owners and privileged roles may bypass row security, so configuration matters. [Row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html).

Proposed shared-project offline authorization: a seven-day lease issued after successful online authorization, matching the default field duration. After expiry, require reauthentication for shared-project access; preserve unsynced device-protected data without deleting it. The pre-trip check must refuse to label a trip ready if the lease will expire during the planned trip. This is an engineering default to revisit if longer field trips are required; it is not a tamper-proof clock enforcement claim.

Revocation is enforced when connectivity returns; an offline browser cannot promise instant revocation or remote wipe. Rely on managed device lock/encryption for device-at-rest protection; do not advertise IndexedDB as application-level encrypted storage. Clear local shared data only through an explicit action that warns about pending records and follows the organization's policy. Stage 5 must resolve lost-device procedures with the administrator.

## ADR 06 Synchronization and revision semantics

Use UUIDs generated once for local entities/operations. The server enforces uniqueness on project plus operation ID and retains the original result/receipt. A retry with the same ID and different payload is a conflict, not another update. Ingest validates payload, project authorization, expected entity revision, and schema version before committing data and receipt together.

Proposed API contracts to finalize in Stage 5:

- `POST /api/v1/projects/{id}/operations`: bounded batch; response includes a disposition for each operation: committed, duplicate-confirmed, rejected, or conflict, with server revision and receipt ID.
- `GET /api/v1/projects/{id}/changes?cursor=...`: opaque cursor with immutable change records and tombstones; persist local changes and cursor transactionally.
- Attachment start/chunk/finish endpoints: durable upload ID, size/checksum, authorization, resumable progress; finish confirms storage integrity before marking the attachment ready.

Server acknowledgement permits removing an outbox payload only after its receipt is durable locally. Keep the field result itself. No dependency on a HEAD request: an actual authenticated sync request establishes reachability. Apply bounded exponential backoff with jitter, explicit manual retry, and visible rejection/conflict handling.

Measurements use immutable revisions with `supersedesId`; corrections preserve original values and reasons. Never merge measurements simply because the same site/parameter/date exists. Review/custody state transitions require the expected revision; simultaneous approvals become conflicts. Hashes support integrity, not measurement truth or authenticated authorship by themselves.

## ADR 07 Backup and schema compatibility

Define a versioned portable backup containing a manifest, canonical records, source import receipts, attachments, and per-entry SHA-256 hashes. The manifest identifies project, schema version, export time, active baseline, record counts, and whether the backup contains unsynced operations. Exclude credentials. Export is an explicit user action and identifies whether the package is encrypted; do not imply encryption from compression.

Validate an entire backup into staging before activating it. Unknown future schema versions are rejected with guidance; supported older versions migrate without modifying the source package. Restore requires online authorization to the original cloud project, retains original IDs, and reconciles operations against server receipts to avoid duplicates. An offline emergency package can be inspected/staged, but cannot establish new project authorization. Hash mismatch, missing attachment, or incomplete manifest blocks activation unless a documented partial-recovery flow is expressly selected.

Technicians receive end-trip backup reminders. Shared project administrators own server backups and restore verification. Optional map tiles/model weights are replaceable caches; field records, import evidence, and pending operations are not.
