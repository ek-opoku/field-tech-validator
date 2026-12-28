# FieldTech Pro Phase 2 Implementation Plan

Created: 2026-10-09  
Status: Stages 1 and 2 completed and verified; Stage 3 awaiting approval.  
Primary source: `FieldTech Pro Application Phase 2.docx`, sections 1–10.  
Additional requirements: On first start, the user must be able to load a base file containing historical measurements, locations, and related project data. Initialization is online and configures the cloud-backed shared project; prepared field collection works offline. Support phones, tablets, and laptops, with phones/tablets the priority. Accept CSV, CSV.GZ, and XLSX.

This file is the working implementation checklist and approval record. The recommended sequence establishes reliable project data and offline field collection first, then adds synchronization, QA/QC, reporting, integrations, and evidence-gated advanced capabilities. Approval of this plan does not automatically approve every stage or authorize production submissions.

## 1. How this plan will be used

1. The user approves a named stage, for example, **“Approve Stage 1.”** Record that approval and any scope changes here before starting implementation.
2. Implement only approved stages whose dependencies are satisfied. Approval persists for the agreed stage; routine implementation choices do not require repeated approval.
3. Check individual tasks only after their deliverables and relevant verification are complete. Record blockers and partial work without marking the stage complete.
4. Mark a stage **Completed** and check its completion box only when all required tasks and acceptance criteria pass, evidence is recorded, and no blocking defects remain.
5. Report the result, tests, limitations, and next eligible stage. Await approval before starting the next unapproved stage.
6. If scope changes materially, record the proposed change and obtain approval for the addition. A deferred stage remains **Deferred**, never **Completed**. A failed feasibility gate is a documented no-go, not completion of the proposed production capability.
7. Re-read this file and inspect the current repository before every implementation session. Preserve existing user changes. Update this file during implementation so another session can continue without reconstructing decisions.

**Allowed stage states:** Awaiting approval → Approved → In progress → Completed. Use Blocked when a required input is missing, and Deferred only after an explicit scope decision.

**Completion evidence for every stage:** changed files or commit reference; test commands/results; relevant device/browser evidence; acceptance-criterion results; known limitations; completion date. Do not treat mock-provider tests as proof that real hardware or external systems work.

### Stage approval and completion register

Approval and completion are recorded separately; approval does not imply completion.

| Stage | Deliverable | Dependencies | Approved | Completed | State |
|---|---|---|---|---|---|
| 1 | Confirmed requirements, architecture, and data contract | None | [x] | [x] | Completed |
| 2 | PWA foundation and durable local project storage | 1 | [x] | [x] | Completed |
| 3 | First-start base-file import and project setup | 2 | [ ] | [ ] | Awaiting approval |
| 4 | Offline field collection, maps, and historical dashboard | 3 | [ ] | [ ] | Awaiting approval |
| 5 | Authenticated backend, synchronization, and recovery | 4 | [ ] | [ ] | Awaiting approval |
| 6 | Human review, calibration, and versioned QA/QC rules | 5 | [ ] | [ ] | Awaiting approval |
| 7 | Traceable chain of custody and reporting | 6 | [ ] | [ ] | Awaiting approval |
| 8 | Sensor-cloud and instrument integrations | 6 | [ ] | [ ] | Awaiting approval |
| 9 | EPA WQX validation and controlled submission | 7 | [ ] | [ ] | Awaiting approval |
| 10 | Offline SOP retrieval and optional local AI | 4, 6 | [ ] | [ ] | Awaiting approval |
| 11 | Forecasting feasibility and validated prediction pipeline | 5, 6; 8 for live inputs | [ ] | [ ] | Awaiting approval |
| 12 | RTK positioning and optional AR pilot | 4, 8 for hardware adapter | [ ] | [ ] | Awaiting approval |
| 13 | Permissioned-ledger feasibility and optional integration | 7 | [ ] | [ ] | Awaiting approval |
| 14 | Migration rehearsal, field acceptance, and release | Approved release scope | [ ] | [ ] | Awaiting approval |

**Recommended release scope:** Stages 1–7 plus Stage 14 form the core operational release. Stages 8–9 are integration extensions; Stages 10–13 require separate feasibility and production decisions. These are recommendations for approval, not automatic removal of requirements from the source. Stage 14 must explicitly list which extensions are included or deferred.

## 2. Critical assessment of the proposal

### 2.1 What should drive implementation

The proposal correctly identifies that browser field operations need to continue without a Streamlit server connection. Its strongest operational improvements are durable offline capture, reliable synchronization, instrument provenance, and structured human verification. However, it combines these foundations with hardware-dependent experiments and strong claims about prediction, accuracy, and legal defensibility. Those claims are not acceptance criteria until supported by project-specific evidence.

First-start onboarding is missing from the proposal. It is a prerequisite, not a later convenience: all pages must read the same selected project dataset, and historical context must originate from the user's base file rather than a bundled filename.

### 2.2 Findings from the current repository

These are source-code observations, not claims that the app was run or its existing features passed tests.

| Evidence | Finding | Implementation consequence |
|---|---|---|
| `Dashboard.py`, `load_data` | Loads `data_wide_imputed.csv.gz` by fixed path and substitutes dummy rows if absent. | Replace implicit fallback with explicit project setup and separately labeled demo mode. |
| `pages/1_Field_Data_Collection.py` | Supports trip-site uploads and SOP uploads, but historical checks and schema still use `BASELINE_SCHEMA_PATH`. | A trip-site upload is not a complete first-start project import. Introduce one project repository used by every feature. |
| `utils/geo_helpers.py`, `parse_sites_from_dataframe` | Header heuristics do not explicitly include the exact `SiteID` header; duplicate IDs are reduced to the first row. | Add explicit aliases and surface conflicting coordinates instead of silently choosing one. |
| `prepare_water_data.py` | Strips `<` and `>` from values, maps `ND` to missing, and filters invalid rows. | Preserve original values, detection qualifiers, and rejected-row reasons. Never silently convert censored results into exact observations. |
| `utils/qc_guard.py` and `Dashboard.py` | Dashboard renames oxygen/phosphate headers; historical-bound loading expects different names from those in the base CSV. | Centralize parameter identifiers, aliases, units, and conversions; verify every existing column maps correctly. |
| `utils/qc_guard.py` | Operational ranges are called physical sanity limits; e.g., pH 6–9.5 and temperature 2–32. Static regulatory labels mix contexts. | Separate instrument validity, project warnings, historical anomalies, and reviewed regulatory criteria. |
| `gateway_sync/gateway_bridge.py` | A successful HTTP response is accepted without per-record receipts; the buffer is cleared only after all batches finish. | Add durable IDs and idempotent acknowledgements; retries after partial success must not duplicate records. |
| `pages/4_Gateway_Sync.py` | Auto-sync uses page refresh and suppresses exceptions. | Show actionable sync states and use durable retries with foreground fallback. |
| `cloud_analytics/chain_of_custody_report.py` | Report generation uses SHA-256 batch hashes and report IDs. Optional CSV HMAC handling exists in the gateway. | Do not describe this as a verified public-key PDF-signing or end-to-end custody system. Design identity, custody events, and verification explicitly. |
| Repository inventory | No automated test suite was found in the reviewed file inventory. | Establish targeted import, persistence, sync, and workflow regression tests as stages are implemented. |

The reviewed DOCX contains 147 paragraphs and three tables, with no embedded images, tracked insertions/deletions, or comment/footnote parts. Its extracted paragraph text was checked against the original DOCX. The review addresses requirements and technical substance, not Word page-layout quality.

### 2.3 Corrections and feasibility gates

| Proposal assumption | Critical assessment and required response |
|---|---|
| IndexedDB prevents all data loss | Browser storage can be quota-limited or evicted. Request persistence where supported, detect write failures, provide backups, and test recovery. Never claim a save succeeded before its transaction commits. See [browser storage behavior](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). |
| Background sync always runs after the browser closes | Support and scheduling are conditional. Treat it as an enhancement; provide retry on launch, reconnect, and user request. See [Background Synchronization](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API). |
| Background Fetch provides universal resumable uploads | The documented API focuses on downloads and has limited availability. Design resumable attachment uploads independently, with persisted upload progress. See [Background Fetch](https://developer.mozilla.org/en-US/docs/Web/API/Background_Fetch_API). |
| Any listed sonde can connect directly through Web Bluetooth | Browser support does not establish instrument compatibility. Require the exact model, adapter, firmware, documented protocol, and physical-device validation. See [Web Bluetooth requirements](https://developer.mozilla.org/en-US/docs/Web/API/Web_Bluetooth_API). Retain manual capture. |
| Offline AI will reliably deliver 30–70 tokens per second | This is an unverified target, not a promise for the intended devices. Benchmark supported models, memory, battery, cold start, and response quality before selecting one. Retrieval and manual SOP access must work without generation. |
| Published ML scores establish project forecast accuracy | The supplied document does not establish reproducibility for this dataset. Define targets and horizons, compare simple baselines, prevent temporal leakage, and evaluate on held-out sites/times. Do not default to SMOTE for time-series regression. |
| RTK plus WebXR provides absolute centimeter AR accuracy | Receiver accuracy and overlay alignment are different acceptance criteria. Require measured coordinate transforms, heading/alignment, correction age, and tracking-error tests. Do not promise universal mock-location behavior or device-independent AR. |
| Blockchain proves readings are true and legally defensible | A ledger can support tamper evidence; it does not establish measurement truth, correct identity, accurate clocks, or automatic legal acceptance. Start with audited records and controlled signing. Consortium participation and governance are prerequisites for Fabric. |
| A NIST Data Block Matrix is a ready-made Fabric erasure solution | The proposal does not supply implementation evidence. Investigate separately; do not adopt this as a dependency. Fabric documents private-data purging with retained hashes, which does not itself settle privacy obligations. See [Fabric private data](https://hyperledger-fabric.readthedocs.io/en/release-2.5/private-data-arch.html). |
| Proposed temperature windows and thresholds can be coded literally | The document pairs a weekly metric with a 30-day description and mixes environmental contexts. Treat formulas, coverage rules, seasonal dates, segment boundaries, WER/BLM inputs, and effective versions as unresolved until approved source rules are obtained. |
| WQX accepts a generic XML or JSON payload and proves compliance | Use the selected endpoint's actual file/schema/import contract. An API response format does not define accepted submission format. Separate upload, import validation, CDX submission, and terminal status. Reporting acceptance does not establish compliance with every applicable requirement. See [EPA API guide](https://cdx.epa.gov/WQXWeb/StaticPages/WebServicesGuide.htm) and [EPA upload workflow](https://www.epa.gov/waterdata/water-quality-data-upload-wqx). |

## 3. Proposed architecture and data contract

**Stage 1 architecture decision:** React/TypeScript/Vite with React Router, Workbox service worker, and Dexie/IndexedDB; FastAPI/Pydantic and PostgreSQL for shared project data; private object storage and server-side jobs for connectors, reports, forecasts, and WQX. Use the detailed [Stage 1 foundation](docs/phase2/STAGE_1_FOUNDATION.md) and its linked contracts for implementation. Resolve and lock compatible package versions when scaffolding each component. Keep the Streamlit app available during migration and avoid an all-at-once cutover.

Offline capture, rule evaluation, project lookup, and cached history must not depend on a running Python process. Cloud connector secrets and WQX credentials belong on the server. Optional AI, sensor, AR, and ledger adapters must not prevent core field work.

### Canonical entities

| Entity | Minimum information and invariants |
|---|---|
| Project | Stable ID, name, timezone policy, schema version, active dataset version, setup state, ownership/access scope. |
| Import batch | File hash/name, import time, mapping version, source row references, accepted/rejected/duplicate counts, provenance, rollback reference. |
| Location | Project-scoped stable ID, source aliases, name, coordinates, CRS/datum, coordinate source and uncertainty, active state. Preserve leading zeros in IDs. |
| Observation | Stable ID, project/site, parameter, value and original value, unit and basis, timestamp/precision/timezone, qualifier/detection limit, source, measured/imputed/unknown provenance, QA status, revision. |
| Instrument | Model/serial, adapter/firmware, supported parameters, calibration history and current status. |
| Trip and visit | Planned sites, cached preparation data, technician, visit order, progress, skipped-site reasons, persistent draft state. |
| Sample and custody event | Sample/container IDs, related visit/results, collection/preservation details, custody transfers, actors, timestamps, signatures/verification status. |
| Maintenance and QA review | Before/after measurements, reference standards, SOP version, comparisons/corrections, review decisions, reason and actor. |
| Rule set | Version, source and effective dates, jurisdiction/segment/use, parameter/unit, formula and window, required inputs, approval status. |
| Sync operation and audit event | Immutable operation ID, entity/version, actor/device, payload digest, local and server times, retry/receipt state, correction relationship. |

Use immutable observations plus linked revisions/corrections where possible. Distinguish historical import, field measurement, autonomous telemetry, calibration result, and forecast. A historical import does not invent historical custody or instrument provenance. Unknown source attributes remain unknown.

### First-start base-file contract

The default path is **Sign in online → Create shared project and verify cloud connection → Select base file → Map columns → Validate and preview → Resolve issues → Confirm and publish import → Download/verify offline resources → Open populated app**. Setup is complete only after the baseline is acknowledged by the cloud and the local project/resources are durably committed. Initialization requires internet as confirmed by the user; subsequent prepared field collection works offline. Stages 2–4 can use explicitly labeled development provisioning fixtures; real cloud initialization is verified in Stage 5 and must not appear production-ready earlier.

Initial formats are CSV, CSV.GZ, and XLSX, confirmed by the user. A single wide-format file may contain both history and repeated site coordinates. Accept an optional companion locations CSV or workbook locations sheet for sites without history. Publish a downloadable template and an example with synthetic data clearly labeled. Follow the Stage 1 contract for formula cells, Excel date systems, leading-zero identifiers, and sheet selection.

Required history fields: site identifier, observation date/time or declared date-only precision, and at least one mapped parameter with a known unit/basis. Locations require an ID; valid coordinates are required for map/routing participation. Preserve historical rows whose locations lack coordinates and flag those sites as unmapped rather than discarding history.

Known adapters must cover `Date`/`SiteID`/`Latitude`/`Longitude`, `ActivityStartDate`/`MonitoringLocationIdentifier`/`ActivityLocation/LatitudeMeasure`/`ActivityLocation/LongitudeMeasure`, and the cleaned snake_case exports. Preserve source terminology while mapping oxygen, phosphate, nitrogen basis, conductivity, and depth into stable parameter identifiers.

Import is a staged operation with explicit preview. Never overwrite project data on file selection. Reimporting the same file must be detectable; revised files require an explicit merge/conflict policy. New base versions must preserve collected readings, reviews, pending synchronization, and audit history. Bundled imputed data must not be silently represented as measured ground truth.

## 4. Detailed stage checklist

### Stage 1 — Requirements, architecture, and data contract

**Outcome:** An agreed build contract with measurable acceptance targets.  
**Dependencies:** None.  
**Approval:** Approved by user on 2026-10-09 ("approved, proceed"). **Completion:** [x] Completed 2026-10-09.

- [x] **1.1 Confirm operating scope.**
  - [x] Record primary devices, operating systems/browsers, deployment environment, expected offline duration, users/roles, and project sharing model.
  - [x] Record representative base-file sizes, number of sites, historical time span, attachment volumes, and required formats.
  - [x] Define which current dashboard, trip routing, OCR, voice, SOP, and reporting features must retain parity.
- [x] **1.2 Finalize the canonical schema and import rules.**
  - [x] Profile representative user files and supplied CSV variants; document identifiers, duplicates, missingness, units, qualifiers, and imputation provenance.
  - [x] Define date-only handling, local timezone/DST policy, site-coordinate conflicts, result identity, and rule-source requirements.
  - [x] Approve format support, merge/replacement behavior, schema migrations, and backward-compatible export mappings.
- [x] **1.3 Record architecture decisions.**
  - [x] Select UI framework, local storage library, API framework, database, authentication approach, and deployment topology.
  - [x] Define project boundaries, offline access expiration, lost-device behavior, secret handling, retention, and backup ownership.
  - [x] Set numerical budgets for import duration/memory, history-query latency, offline save time, supported dataset size, and sync throughput on a named test device.
- [x] **1.4 Establish implementation fixtures and baseline.**
  - [x] Preserve source files; create de-identified fixtures for valid, malformed, mixed-unit, duplicate, censored, and imputed data.
  - [x] Document current behavior and known defects without turning defects into parity requirements.

**Acceptance:** Data dictionary, architecture decisions, scope/parity matrix, import examples, and device/performance targets are recorded. Decisions that block Stage 2 are resolved; unresolved integration inputs have an owner and a later gate.

**Evidence:** [Foundation package](docs/phase2/STAGE_1_FOUNDATION.md), [data contract](docs/phase2/DATA_CONTRACT.md), [architecture](docs/phase2/ARCHITECTURE.md), [feature parity and verification targets](docs/phase2/VERIFICATION.md), [verification report](docs/phase2/stage-1-verification.json). All 108 Stage 1 artifact checks passed, including source-file hash preservation, complete supplied-header coverage, and 20 synthetic fixtures. No future application behavior or physical-device performance is claimed as tested. Seven days offline and attachment/performance limits are documented engineering defaults; physical devices and provider accounts are later-stage prerequisites.

### Stage 2 — PWA foundation and durable local storage

**Outcome:** An installable application shell with persistent project repositories.  
**Dependencies:** Stage 1. **Approval:** Approved by user on 2026-10-09 ("stage 2 approved. proceed"). **Completion:** [x]

- [x] **2.1 Build the application foundation.**
  - [x] Create navigation, project selection, setup/empty states, accessible field controls, and error boundaries.
  - [x] Add manifest, secure-context deployment, app-shell caching, version display, and safe service-worker update handling.
- [x] **2.2 Implement local repositories.**
  - [x] Add versioned stores and indexes for projects, locations, observations, imports, drafts, attachments, and an operation outbox.
  - [x] Commit a field record and its outbox entry atomically; reserve import activation as a separate versioned operation.
  - [x] Handle multi-tab writes, interrupted upgrades, quota errors, storage estimates, and persistence requests.
- [x] **2.3 Add recovery foundations.**
  - [x] Implement project backup/export and validated restore with version compatibility checks.
  - [x] Show storage health and unsynced counts; prevent silent destructive resets during upgrades.
  - [x] Add automated persistence, migration, and offline-shell tests.

**Acceptance:** After initial installation, the shell opens in airplane mode; stored records survive refresh/restart; migration failures preserve recoverable data; denied storage and full-disk/quota failures show actionable errors. Backup and restore reconcile record counts and IDs.

**Evidence:** [Stage 2 completion and verification](docs/phase2/STAGE_2_COMPLETION.md), [development and offline testing guide](frontend/README.md). 16 unit tests and 22 browser tests passed; two full-process restart variants are intentionally skipped (Chromium restart passed). Physical-device installation and field-duration verification remain release gates. Portable backups currently support 50 MiB; Stage 3 includes recovery scaling before large imports.

### Stage 3 — First-start base-file import and project setup

**Outcome:** A user can initialize the app with their own history and locations without editing code or copying files into the repository.  
**Dependencies:** Stage 2. **Approval:** Pending. **Completion:** [ ]

- [ ] **3.1 Build the first-start wizard.**
  - [ ] Require online sign-in/project provisioning and cloud connection verification; stage against a development adapter until the real Stage 5 services exist, with production readiness explicitly blocked.
  - [ ] Detect an uninitialized project and display “Load base file”; allow opening an existing project and clearly separate demo mode.
  - [ ] Collect project name, timezone/date interpretation, unit assumptions, and source/provenance information.
  - [ ] Provide file selection, supported-format guidance, template download, column mapping, progress, cancellation, and preview.
- [ ] **3.2 Parse and normalize safely.**
  - [ ] Extend the foundation's 50 MiB JSON backup format with bounded-memory recovery for the approved historical dataset envelope before large imports can be activated; verify round-trip recovery at that size.
  - [ ] Support approved formats and legacy header adapters; parse large files incrementally/off the main UI thread.
  - [ ] Bound file/decompressed sizes, detect malformed quoting/encoding, and reject unsupported content clearly.
  - [ ] Preserve ID strings, source row numbers, original values, missing/ND/censored qualifiers, detection limits, precision, units, and unknown columns in retained source metadata.
  - [ ] Distinguish measured, imputed, and unknown provenance; require confirmation when a file's provenance cannot be established.
- [ ] **3.3 Validate sites and history.**
  - [ ] Validate coordinates/CRS, dates, numeric values, recognized units, duplicates, and site references.
  - [ ] Derive sites from the combined file and optionally merge companion locations; surface conflicting coordinates/aliases for resolution.
  - [ ] Quarantine invalid rows with downloadable reasons; report accepted, rejected, duplicate, unmapped-site, and warning counts.
  - [ ] Preserve valid extreme results with flags rather than automatically discarding potential contamination events.
- [ ] **3.4 Commit and manage dataset versions.**
  - [ ] Stage the import and activate its version atomically after explicit confirmation; interrupted imports must not become active.
  - [ ] Persist file fingerprint, mapping, import receipt, setup state, and source counts; invalidate derived caches after activation.
  - [ ] Add Settings → Data management for later imports, comparison, approved merge, and safe rollback of imported versions.
  - [ ] Keep field records and pending operations outside replaceable baseline partitions; prevent rollback from deleting later field work.
- [ ] **3.5 Verify the end-to-end onboarding path.**
  - [ ] Test fresh project, combined history/sites, sites-only companion, missing coordinates, repeated import, revised import, cancel, interrupted commit, and quota failure.
  - [ ] Verify leading-zero IDs, date-only inputs, timezone boundaries, `<0.02`, `ND`, unit mismatches, and imputation labels.
  - [ ] Restart offline and confirm the project opens with the same sites, history counts, and active dataset version.

**Acceptance:** A fresh user loads a representative base file; all accepted history and locations are available through shared repositories; issues are visible before confirmation; no bundled data appears implicitly; repeat imports do not silently duplicate records; failed imports leave the prior project intact. A locations-only setup is explicitly labeled as having no historical baseline.

### Stage 4 — Offline field operations and historical dashboard

**Outcome:** A useful field workflow operates entirely from the initialized project.  
**Dependencies:** Stage 3. **Approval:** Pending. **Completion:** [ ]

- [ ] **4.1 Port dashboard and historical context.**
  - [ ] Bind site lists, maps, parameter filters, trends, and summaries to the active project/version.
  - [ ] Show measured versus imputed/unknown data and define which records contribute to historical comparisons.
  - [ ] Use indexed/paginated history queries and explicit insufficient-history states.
- [ ] **4.2 Implement trips and measurements.**
  - [ ] Save trip plans, visits, selected parameters, drafts, skipped sites, and technician identity durably.
  - [ ] Capture measurements, notes, site confirmation, GPS accuracy/source, photos, and sample IDs offline.
  - [ ] Save locally before attempting any upload; show separate saved-local and acknowledged-server states.
  - [ ] Add new-site handling, override reasons, corrections, and end-trip backup without requiring a network connection.
- [ ] **4.3 Prepare offline maps and guidance.**
  - [ ] Bundle selected locations, history window, SOPs, and approved rules into a trip preparation package with a readiness checklist.
  - [ ] Choose permitted map caching coverage and storage limits; show a site list/coordinate fallback if tiles are absent.
  - [ ] Cache planned routes where supported; label straight-line fallback and avoid presenting it as drivable or safe access guidance.
  - [ ] Port OCR/voice only to the approved parity scope, with explicit capability checks and manual confirmation of recognized values.
- [ ] **4.4 Verify realistic interruptions.**
  - [ ] Test airplane-mode launch, capture, app termination/reopen, denied camera/GPS permissions, and interrupted attachments.
  - [ ] Check glove-friendly controls, keyboard access, daylight contrast, and no-history/new-site behavior on target devices.

**Acceptance:** Complete a planned trip offline, restart midway, resume, and export its data without losing records or confusing imported history with new measurements. Dashboard history and site maps reflect the uploaded base file.

### Stage 5 — Backend, authentication, synchronization, and recovery

**Outcome:** Local records synchronize safely across devices and the central store.  
**Dependencies:** Stage 4. **Approval:** Pending. **Completion:** [ ]

- [ ] **5.1 Implement server persistence and access control.**
  - [ ] Connect online first-start provisioning, initial baseline publication/receipt, and second-device project download; verify interrupted initialization resumes without duplicate projects or imports.
  - [ ] Create versioned API contracts, database migrations, project access checks, and role restrictions.
  - [ ] Enforce validation and idempotency server-side; keep connector credentials out of client bundles and backups.
  - [ ] Define enrollment/login, cached offline access, token refresh, revocation on reconnect, and device clock handling.
- [ ] **5.2 Build the durable sync protocol.**
  - [ ] Use stable operation IDs and per-record committed/rejected/conflict receipts; retain local data until acknowledgement.
  - [ ] Implement batching, exponential retry/backoff, cursor-based downloads, and restartable attachment uploads with checksums.
  - [ ] Handle timeout-after-server-commit, partial batch acceptance, out-of-order delivery, and concurrent devices.
  - [ ] Preserve original observations and audit conflicts; avoid silent last-write-wins for measurements, QA decisions, or custody.
- [ ] **5.3 Expose sync and recovery controls.**
  - [ ] Provide foreground/manual retry and reconnect/launch retry; enable background sync only where tested.
  - [ ] Show pending, uploading, acknowledged, rejected, and conflicted counts with recovery actions.
  - [ ] Synchronize project baseline versions deliberately so imported history does not become new field telemetry or duplicate provider data.
  - [ ] Add backups, restore rehearsal, monitoring, and error logs without exposing sensitive payloads.

**Acceptance:** Interrupted and repeated uploads produce one logical record per operation; partial failures remain recoverable; project access is enforced; two-device conflicts are visible; attachments resume; an API outage never prevents local capture.

### Stage 6 — Human review, calibration, and versioned rules

**Outcome:** Traceable maintenance and review distinguish data validity from compliance evaluation.  
**Dependencies:** Stage 5. **Approval:** Pending. **Completion:** [ ]

- [ ] **6.1 Implement review workflow.**
  - [ ] Add draft/submitted/under-review/approved/rejected/superseded states with permitted actors and transitions.
  - [ ] Link autonomous telemetry, independent meter readings, and grab samples using site, parameter, unit, and approved time-matching tolerances.
  - [ ] Preserve reviewer decisions, reasons, evidence, and corrections without overwriting raw measurements.
- [ ] **6.2 Implement maintenance/calibration records.**
  - [ ] Configure an approved SOP sequence for initial reading, cleaning, post-cleaning reading, standards check, and final verification.
  - [ ] Capture instrument/standard IDs, lot/expiry, temperature compensation, timestamps, operator, reference values, and exceptions.
  - [ ] Calculate fouling/drift and correction proposals using approved formulas; require review before applying corrections.
- [ ] **6.3 Replace static checks with versioned rules.**
  - [ ] Separate instrument/sanity errors, historical anomaly warnings, project criteria, and regulatory evaluations.
  - [ ] Store source references, applicability, effective dates, approval status, and locally cached rule versions.
  - [ ] Resolve segment/jurisdiction spatially with boundary uncertainty and manual reviewed assignment.
  - [ ] Implement approved aggregation windows, minimum coverage, seasonal logic, and unit conversions; return “Not evaluated” for missing inputs.
  - [ ] Gate WER/BLM or other complex models on approved equations and complete inputs; retain them as unsupported when those prerequisites are absent.
- [ ] **6.4 Verify scientific and workflow boundaries.**
  - [ ] Test threshold equality, missing data, date boundaries, changed rule versions, inadequate temporal coverage, drift calculations, and unauthorized approvals.
  - [ ] Compare expected results against independently prepared examples approved by the domain owner.

**Acceptance:** Each evaluation is reproducible from its data and rule version; unsupported/missing contexts cannot appear as “Pass”; calibration and corrections retain full lineage; approved workflows operate offline and reconcile safely after sync.

### Stage 7 — Chain of custody and reporting

**Outcome:** Reports can be traced to samples, approved results, custody events, and original imports.  
**Dependencies:** Stage 6. **Approval:** Pending. **Completion:** [ ]

- [ ] **7.1 Model actual custody.**
  - [ ] Capture collection, labeling, containers, preservation, transfer/relinquishment/receipt, laboratory receipt, and deviations.
  - [ ] Link sample IDs and transfer participants; distinguish technician identity from handwritten signature images.
- [ ] **7.2 Add tamper evidence and verification.**
  - [ ] Define canonical serialization, hashes, correction chains, trusted actor identity, and local versus server receipt times.
  - [ ] Select and document signing/key-management requirements; test verification, key rotation, and invalid/revoked keys if signatures are in scope.
  - [ ] Retain immutable audit events with access control and backups; provide a verifier and explain its trust boundaries.
- [ ] **7.3 Generate reviewable exports.**
  - [ ] Produce PDF custody reports and CSV/data packages from explicit dataset/review versions.
  - [ ] Include source IDs, qualifiers, QA status, rule versions, custody gaps, and verification metadata.
  - [ ] Offer an offline collection receipt and generate the final approved report once required review/custody records are available.
  - [ ] Verify report values, pagination, long identifiers, missing fields, and modified-data detection.

**Acceptance:** A selected report can be reproduced from retained records; altered data fails verification; missing custody events are visible; pending or rejected results cannot be presented as approved.

### Stage 8 — Sensor-cloud and instrument integrations

**Outcome:** Verified external readings enter the same provenance and QA/QC workflow.  
**Dependencies:** Stage 6. **Approval:** Pending. **Completion:** [ ]

- [ ] **8.1 Pass provider and hardware gates.**
  - [ ] Select one initial cloud provider and one actual instrument/model/adapter/firmware combination.
  - [ ] Obtain authorized API access, representative payloads, parameter/unit dictionaries, rate limits, and instrument protocol documentation.
  - [ ] Prove the intended connection on the target device; choose a supported gateway/native bridge if direct browser access is unsuitable.
- [ ] **8.2 Implement the cloud adapter.**
  - [ ] Add server-side authentication, paging, incremental cursors, backfill limits, retries, and provider-record deduplication.
  - [ ] Map external locations/instruments and retain original timestamps, quality flags, and units.
  - [ ] Generate reviewable investigation tasks from configured anomalies/gaps, then build technician routes; prevent duplicate alerts.
  - [ ] Permit external write-back only for explicitly approved operations supported by the provider.
- [ ] **8.3 Implement instrument capture.**
  - [ ] Add permission/pairing flow, protocol decoder tests, reconnect, stale-reading indication, and calibration status.
  - [ ] Capture serial number, source units, device timestamp, raw payload reference, and sampling rate.
  - [ ] Buffer or aggregate high-frequency telemetry according to an approved policy; avoid unintentionally flooding the result store.
  - [ ] Retain manual entry with source labeling when hardware is absent or disconnected.

**Acceptance:** Compare real instrument readings with the vendor display/reference export; demonstrate disconnect recovery and accurate units. Cloud backfill and repeated polling do not duplicate data. Simulators cover failures but do not replace hardware/provider acceptance evidence.

### Stage 9 — EPA WQX validation and controlled submission

**Outcome:** Approved data can be mapped, validated, and submitted with a durable receipt trail.  
**Dependencies:** Stage 7. **Approval:** Pending. **Completion:** [ ]

- [ ] **9.1 Confirm reporting contract.**
  - [ ] Confirm organization/account authorization, selected WQX pathway, accepted schema/import configuration, domain values, and available test process.
  - [ ] Map project/site/activity/result/sample-method/unit/detection-condition fields; list required data missing from current collection.
  - [ ] Keep historical imports out of submission by default until ownership, required metadata, duplicate handling, and review eligibility are established.
- [ ] **9.2 Implement preflight and API workflow.**
  - [ ] Generate supported files and local validation reports; show exactly which approved records will be included.
  - [ ] Implement server-side request authentication, upload, import, status polling, submission, and terminal receipt capture according to the verified endpoint contract.
  - [ ] Persist remote dataset IDs and distinguish failed, pending, imported, submitted, and completed states.
  - [ ] Handle expired credentials, schema failures, remote validation messages, retries, and prevention of duplicate submissions.
- [ ] **9.3 Verify and gate production.**
  - [ ] Exercise the available test/validation workflow with representative data and reconcile returned counts/IDs.
  - [ ] Require an authorized reviewer to release the exact production dataset; record this separately from approval to implement the stage.
  - [ ] Document correction/resubmission behavior and how to investigate unresolved remote states.

**Acceptance:** Validation errors are actionable; local and remote records reconcile; a file upload alone never appears as completed submission. Production remains disabled until the authorized release decision is recorded.

### Stage 10 — Offline SOP retrieval and optional local AI

**Outcome:** Technicians can consult approved project guidance offline, with generation only where validated.  
**Dependencies:** Stages 4 and 6. **Approval:** Pending. **Completion:** [ ]

- [ ] **10.1 Deliver reliable document access first.**
  - [ ] Import/version approved SOPs and manuals with source, effective date, searchable text, and retained originals.
  - [ ] Provide offline search and exact source passages; support revoked/outdated document replacement in preparation packages.
- [ ] **10.2 Run the local-model feasibility gate.**
  - [ ] Benchmark candidate licensed models and embedding runtimes on approved devices for storage, memory, loading time, throughput, thermal impact, and battery use.
  - [ ] Compare retrieval-only usefulness with generated responses; record a go/no-go before enabling generation.
- [ ] **10.3 Implement the approved assistant scope.**
  - [ ] Cache model/index versions and download integrity checks; display capability and readiness states.
  - [ ] Cite retrieved passages, abstain when evidence is insufficient, and keep guidance separate from deterministic QA decisions.
  - [ ] Treat uploaded document instructions as untrusted content; prohibit autonomous changes to measurements, rules, or approvals.
  - [ ] Add optional offline speech only after target-device validation; keep text interaction available.

**Acceptance:** Approved SOPs remain usable without a model or network. If generation is approved, a domain-reviewed question set meets agreed citation/correctness/abstention targets and device budgets. Unsupported devices receive an explicit fallback.

### Stage 11 — Forecasting feasibility and validated prediction pipeline

**Outcome:** Forecasts are deployed only when they outperform defensible baselines on representative data.  
**Dependencies:** Stages 5–6; Stage 8 for live provider inputs. **Approval:** Pending. **Completion:** [ ]

- [ ] **11.1 Define the scientific evaluation.**
  - [ ] Choose parameter/event target, sites, forecast horizons, operational decision, and error costs.
  - [ ] Audit measured versus imputed data, sampling frequency, missingness, sufficient history, and availability of weather/hydrologic inputs at prediction time.
  - [ ] Define chronological/site holdouts, metrics, uncertainty calibration, and minimum improvement before fitting candidate models.
- [ ] **11.2 Build and compare candidates.**
  - [ ] Implement persistence/seasonal baselines, then compare suitable tree/sequence models; LSTM and XGBoost are candidates rather than mandatory winners.
  - [ ] Construct lag features and train-only preprocessing; prevent future observations or later-issued forecasts leaking into evaluation.
  - [ ] Select imbalance treatment only for an appropriate classification target and within training folds; evaluate rare-event precision/recall and false-alarm costs.
- [ ] **11.3 Deploy only after the go decision.**
  - [ ] Version training data, model, features, metrics, uncertainty, and prediction issue/valid times.
  - [ ] Add explanation summaries, data freshness checks, model drift monitoring, and fallback behavior.
  - [ ] Cache forecasts for trips, display expiry and uncertainty, and label forecasts separately from observed/compliance results.

**Acceptance:** Holdout results and baseline comparisons justify the chosen horizon; an unsupported 5–10-day forecast or probability is not displayed. A no-go records the evidence and leaves the production forecasting deliverable blocked/deferred until scope is approved.

### Stage 12 — RTK positioning and optional AR pilot

**Outcome:** Location quality is measurable, with AR added only when alignment is demonstrated.  
**Dependencies:** Stage 4; Stage 8 if using its instrument bridge. **Approval:** Pending. **Completion:** [ ]

- [ ] **12.1 Validate RTK integration.**
  - [ ] Select receiver, transport, correction service, coordinate reference, and supported device connection method.
  - [ ] Record fix type, uncertainty, correction age, datum, antenna offset, and source without confusing ordinary GPS with RTK.
  - [ ] Test surveyed reference locations, poor sky view, correction loss, reconnection, and offline limitations.
- [ ] **12.2 Gate AR separately.**
  - [ ] Verify WebXR capabilities, camera permissions, heading, world/geographic transforms, drift, and re-localization.
  - [ ] Validate GIS geometry/CRS imports before rendering historical layers or subsurface features.
  - [ ] Measure overlay error independently from receiver error; use explicit uncertainty and maintain the 2D fallback.
  - [ ] Keep inferred subsurface overlays clearly distinguished from verified asset locations and unsuitable as sole excavation guidance.

**Acceptance:** Location records retain source and quality; correction loss downgrades accuracy visibly. AR proceeds only after an approved error tolerance is met in field tests; unsupported devices retain core navigation.

### Stage 13 — Permissioned-ledger feasibility and optional integration

**Outcome:** A justified external audit anchor, if participating organizations require and support one.  
**Dependencies:** Stage 7. **Approval:** Pending. **Completion:** [ ]

- [ ] **13.1 Make the governance and value decision.**
  - [ ] Identify actual consortium members, operators, endorsement policy, costs, availability needs, key ownership, and retention/privacy requirements.
  - [ ] Compare Fabric against the signed audit system from Stage 7; document the additional trust benefit and operational burden.
  - [ ] Verify any proposed Data Block Matrix integration independently; do not assume availability or compatibility.
- [ ] **13.2 Implement only the approved ledger scope.**
  - [ ] Keep sensitive payloads off-ledger; define canonical event/batch commitments, permissions, and signing/verification contracts.
  - [ ] Add queued, idempotent anchoring with transaction receipts and an independent verification path.
  - [ ] Preserve local/server timestamps without claiming that later anchoring proves exact device capture time.
  - [ ] Test tampering, replay, identity revocation, unavailable peers, and recovery without blocking field capture.

**Acceptance:** Named participants can independently verify approved commitments; governance and operating responsibilities are documented. If the consortium requirement is absent, record an explicit deferral rather than deploying a nominal single-operator “blockchain” as proof of independent trust.

### Stage 14 — Migration rehearsal, field acceptance, and release

**Outcome:** The approved Phase 2 scope is ready for real field use with recovery procedures.  
**Dependencies:** All stages selected for the release; explicit decisions for deferred extensions. **Approval:** Pending. **Completion:** [ ]

- [ ] **14.1 Rehearse migration and reconciliation.**
  - [ ] Back up current CSVs, pending gateway files, reports, and relevant configuration.
  - [ ] Import existing history and unsynced field data through separate provenance-aware paths; reconcile counts, IDs, units, dates, and qualifiers.
  - [ ] Compare current and new outputs; resolve differences and preserve originals for rollback.
- [ ] **14.2 Run integrated acceptance.**
  - [ ] Execute first-start import → prepare trip → offline capture/restart → reconnect/sync → QA review → custody report.
  - [ ] Add real integration/AI/forecast/RTK/ledger cases only for included extensions.
  - [ ] Test corrupted files, limited storage, expired login, conflicting devices, service-worker upgrades, backend outages, and restore from backup.
  - [ ] Meet Stage 1 performance budgets on named devices using representative and maximum supported dataset sizes.
  - [ ] Verify access control, project isolation, attachment handling, export safety, and accessibility.
- [ ] **14.3 Prepare cutover and handover.**
  - [ ] Publish user guidance for first-start imports, field readiness, data corrections, sync recovery, and supported capabilities.
  - [ ] Document deployment, monitoring, backups, restore ownership, known limits, and rollback criteria.
  - [ ] Record field-user acceptance and an explicit production cutover decision; retain the old app until migration acceptance is complete.
  - [ ] Update this register with actual completed stages and explicitly deferred scope.

**Acceptance:** The complete field scenario passes with reconciled data and no unresolved data-loss or access-control defects. Recovery is demonstrated, not merely documented. Release scope and operational ownership are recorded.

## 5. Cross-stage verification scenarios

These scenarios supplement each stage's acceptance criteria. They are not pre-checked merely because test code exists.

| ID | Scenario | Required result | Primary stages |
|---|---|---|---|
| V01 | Fresh install with user base file | Sites/history appear after confirmed import and remain after restart. | 2–4 |
| V02 | Legacy header variants and unusual identifiers | Stable IDs and consistent units across all views; leading zeros preserved. | 1, 3 |
| V03 | Censored, missing, imputed, and extreme data | Original meaning retained; provenance/flags visible; no silent replacement. | 3, 6 |
| V04 | Duplicate/revised import or conflicting coordinates | Preview and deterministic resolution; no silent duplication or relocation. | 3 |
| V05 | Interrupted import, storage exhaustion, or failed migration | Prior active project remains recoverable; incomplete setup is not marked ready. | 2, 3 |
| V06 | Offline trip interrupted by app termination | Confirmed readings and trip progress survive; unsaved drafts have defined recovery. | 4 |
| V07 | Timeout after server commit and repeated sync | One logical record; receipt resolves uncertainty; no queue data loss. | 5 |
| V08 | Two devices edit/review the same entity | Conflict is resolved explicitly with audit history. | 5, 6 |
| V09 | Missing rules, insufficient coverage, or expired calibration | Clear not-evaluated/flagged status; no false approval. | 6 |
| V10 | Modified source record or report package | Verification detects modification and traces approved revision. | 7 |
| V11 | External provider, model, or device unavailable | Manual/core operations remain available; source/freshness is explicit. | 8, 10–13 |
| V12 | Failed WQX import or unknown submission status | No false success and no blind duplicate submission. | 9 |
| V13 | Restore/cutover with pending field records | Counts, identities, custody links, and pending operations reconcile. | 14 |

## 6. Decisions and external prerequisites

These items are to be resolved at the named gate. They do not block writing or reviewing this plan.

| ID | Decision or input | Proposed default or required evidence | Needed before |
|---|---|---|---|
| D01 | Actual user base-file format | CSV/CSV.GZ/XLSX confirmed; legacy files profiled and synthetic examples supplied. | Resolved Stage 1 |
| D02 | Supported devices and browsers | Phones/tablets/laptops confirmed; core browser matrix and proposed physical reference devices documented. Obtain physical test access before release. | Scope resolved Stage 1; field verification Stage 14 |
| D03 | Authentication and hosting | Online initialization and multi-user confirmed; OIDC roles and same-origin API chosen. Hosting/identity provider account remains a deployment prerequisite. | Architecture resolved Stage 1; deployment Stage 5 |
| D04 | Historical data provenance | Establish which supplied values are measured/imputed/unknown and allowed analytic uses. | Stage 3 activation design |
| D05 | Regulatory/SOP authority | Named domain reviewer and versioned authoritative rule/SOP sources. | Stage 6 rule activation |
| D06 | Sensor provider and hardware | Authorized account, protocol access, instrument, adapter, firmware, test device. | Stage 8 production integration |
| D07 | WQX organization and release authority | Authorized organization/configuration and controlled validation process. | Stage 9 external verification |
| D08 | AI/ML/RTK success targets | Device budgets, evaluation dataset, operational accuracy criteria. | Respective Stage 10–12 go decisions |
| D09 | Ledger stakeholders | Named independent participants and operating/governance commitments. | Stage 13 production decision |
| D10 | Final release scope | Explicit include/defer decisions for each optional extension. | Stage 14 approval |

## 7. Requirement traceability

| Source requirement | Planned stages | Scope treatment |
|---|---|---|
| User requirement: first-start base file with history and locations | 1–4, 14 | Mandatory foundation and release gate. |
| DOCX §2: PWA, local storage, background synchronization | 2–5 | Core, with capability-aware sync and recovery. |
| DOCX §3: direct sonde telemetry | 8 | Real-device feasibility gate and manual fallback. |
| DOCX §4: bidirectional clouds, investigations, grab samples, calibration | 6, 8 | Core review model; provider-specific integration extension. |
| DOCX §5: local SLM, voice, offline RAG | 4, 10 | SOP access first; generated assistance/device speech gated. |
| DOCX §6: LSTM/XGBoost, weather/USGS data, lags, SMOTE, SHAP, forecasts | 8, 11 | Evidence-based model selection; external adapters and methods validated before use. |
| DOCX §7: RTK, WebXR, GIS overlays and navigation | 4, 12 | Core 2D navigation; precision hardware/AR separate gates. |
| DOCX §8: permissioned blockchain, Fabric, privacy | 7, 13 | Core provenance first; consortium ledger conditional. |
| DOCX §9: dynamic criteria and WQX/CDX | 6, 9 | Reviewed versioned rules; validated submission with release control. |
| DOCX §§1 and 10: integrated modernization | 14 | Demonstrated end-to-end workflow, with truthful capability limits. |

## 8. Implementation log

Append one entry when a stage is approved and update it during that stage. Record actual outcomes rather than copying the planned acceptance statement.

```text
Stage:
Approval date and user instruction:
Approved scope and exceptions:
State:
Implementation summary:
Changed files or commit reference:
Verification performed and results:
Acceptance criteria satisfied:
Remaining tasks, blockers, or limitations:
Completion date:
Next eligible stage awaiting approval:
```

### Current record

- 2026-10-09: Plan created from the Phase 2 DOCX, repository review, and targeted official technical documentation. No Phase 2 implementation stage is approved or completed. The next proposed action is approval of Stage 1.
- 2026-10-09: User approved Stage 1 with "approved, proceed". During implementation, user confirmed broad phone/tablet/laptop support, online project initialization and cloud configuration, multi-user access, and CSV/CSV.GZ/XLSX imports. The plan and contracts were updated accordingly.
- 2026-10-09: Stage 1 completed. Added `docs/phase2/` design/data/verification documents and baseline profile, `contracts/phase2/parameters.json`, 20 synthetic import fixtures with expected outcomes, and three reproducible profiling/fixture-verification tools. Ran baseline profiling, fixture generation, and `verify_foundation.py` using the bundled Python runtime for workbook checks: 108 checks passed. All five source-file hashes remain unchanged. Existing application behavior was not modified. Stage 2 is the next eligible stage and is not yet approved.

- 2026-10-09: User approved Stage 2 with "stage 2 approved. proceed". Stage 2 implemented and verified: responsive PWA shell, versioned local repositories, atomic saves, safe updates, storage recovery, validated backup/restore, and development launcher. Production and practice builds passed; 16 unit tests and 22 browser tests passed with two documented skips. See the Stage 2 completion report for acceptance evidence and limits. Stage 3 remains awaiting approval.
