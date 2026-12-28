# Phase 2 data and first-start import contract

Contract version: 1. Decision date: 2026-10-09. Supported input formats: CSV, CSV.GZ, and XLSX, as confirmed by the user. This is the implementation specification; the importer is built in Stage 3 and connected to production identity/cloud services in Stage 5.

## First-start and shared-project lifecycle

1. **Connect online:** Show connectivity requirements, sign in, select an organization, and create a project or accept access to an existing project. Only administrators create/replace shared baselines; technicians download the approved project package.
2. **Configure connection:** Use the configured trusted API environment, verify project access and storage readiness, and display connection status. Do not request cloud database passwords or arbitrary ingest URLs from a technician. Deployment administrators configure external providers server-side.
3. **Load base file:** Accept a combined history/locations file, a workbook with separate sheets, or a history file plus companion locations. Retain original source content and hash in import staging.
4. **Map and preview:** Confirm sheet/header row, site/date/coordinate/parameter mappings, units/basis, timezone/precision, and source provenance. Show raw and normalized examples side by side. Ambiguous mappings are not silently accepted.
5. **Validate:** Report file errors, row errors, result-level errors, duplicate candidates, coordinate conflicts, unsupported units, missingness, and qualifiers. Allow explicit exclusion of bad rows/results with an issue report; never silently omit them.
6. **Confirm and publish:** Require the user to confirm the exact import summary. Upload immutable staging content and request server validation/activation with an idempotent import ID. The server transaction commits baseline version and receipt; interrupted requests resume/query that same ID.
7. **Activate locally:** Persist the server-approved baseline/version, locations, receipts, and required offline resources. Commit the local active pointer and setup state only when these prerequisites succeed. A server commit followed by local failure is resumable; it is not a second import.
8. **Prepare field use:** Select trip sites, history window, rules/SOPs, and optional attachments/maps. Show offline readiness, authorization expiry, last sync, and backup status. Subsequent launches open the initialized project; no repeated file upload is required.

Project setup states: `new`, `provisioning`, `import_staged`, `publishing`, `downloading`, `ready`, `needs_attention`. Only `ready` enters production field work. Ending a trip does not clear project initialization. A different device signs in online and downloads the same baseline rather than requiring reimport. Offline loss during initialization keeps resumable state but does not grant field readiness.

Stages 2–4 use a clearly identified development provisioning adapter to verify local functionality. Production configuration must reject that adapter. End-to-end online initialization remains a Stage 5 acceptance gate; it must not be represented as finished at Stage 3.

## Scalar conventions

- IDs are opaque UUID strings for entities. A source site identifier is a separate case-sensitive string, trimmed at the edges but never numerically coerced; `001` differs from `1`. Matching aliases requires a recorded user decision.
- Wire schema fields use camelCase. All records include `schemaVersion: 1`, `id`, `projectId`, `createdAt` (UTC instant), and `revision` (positive integer). Imported original identifiers remain available.
- Numeric measurement values are finite numbers or null. Preserve original decimal text to prevent display rounding from changing evidence. NaN and infinities are invalid. Display rounding is not persisted back into raw values.
- Unknown is explicit null or an enum value, never invented zero. Latitude/longitude zero are valid values. Coordinate pairs must both be supplied or both absent; missing sites may remain unmapped.
- Keep `observedDate` as YYYY-MM-DD for every result. Date-only data has `timePrecision: date` and `observedAt: null`. It cannot participate in calculations requiring intraday timing.
- An exact instant uses RFC 3339 with offset and normalized UTC `observedAt`; retain `originalTimestamp`, `sourceTimezone`, and `utcOffsetMinutes`. Naive local date-times require a confirmed IANA timezone. DST gaps are invalid; ambiguous times require an offset choice. Locale-ambiguous text dates require a selected format; no silent day/month guessing.
- Import timestamps, device collection times, and server receipt times are separate fields. Neither filename time nor import time substitutes for collection time.

## Canonical records

| Record | Required content beyond common fields | Rules and indexes |
|---|---|---|
| Project | organizationId, name, timezone, setupState, activeDatasetVersionId, cloudProjectId | Membership applies server-side; ready requires a baseline receipt and cached resources. |
| DatasetVersion | importIds, status, sourceSummary, approvedBy, serverReceiptId | Immutable after activation; one active pointer per project. |
| ImportBatch | originalFileName, fileSha256, decodedContentSha256, parser/mapping versions, selected sheets, counters, issues, source provenance | Same payload represented as CSV/GZ is recognized. XLSX semantic duplicates also compare mapped result identity. |
| Location | sourceSiteId, aliases, displayName, active | Unique sourceSiteId within project. Stable ID survives baseline changes. |
| LocationVersion | locationId, datasetVersionId, latitude, longitude, crs, accuracyMeters, coordinateSource | Initial CRS WGS84/EPSG:4326 only. Projected inputs require an explicit supported transform or correction before mapping use. |
| Result | locationId, parameterId, observedDate, timePrecision, observedAt, originalValue, value, unit, basis, qualifier, detectionLimit, provenance, sourceKind, qaStatus | Index by project/site/parameter/date and dataset version. Do not deduplicate solely on that index. |
| Result source | importBatchId, sheet, row, column, sourceRecordId, originalUnit, originalTimestamp, instrumentId, methodId | Source fields may be unknown; at least one traceable import or field event is required. |
| Result revision | supersedesId, reason, actorId, effectiveAt | New immutable record; never erase raw value or original review evidence. |
| Trip/Visit | planned site IDs, technicianId, status, visit order, startedAt/endedAt, visit coordinates and quality | Persist drafts/progress. Planned and actual coordinates are distinct. |
| Instrument | serial/model, parameter capabilities, firmware/adapter, calibration state | Unknown instrument is allowed for historical imports but cannot be invented. |
| Attachment | entityId, mediaType, byteLength, sha256, localBlobRef, remoteRef, uploadState | Referenced content must be accounted for in backup/restore. |
| RuleSet/Review | sourceVersion, applicability, reviewer/actor, evaluatedResultRevision, ruleVersion, decision/reason | No rule implies not evaluated, not pass. |
| Sample/CustodyEvent | sample/container IDs, visit, action, actor/recipient, event time, preservation and signatures | Full fields finalized in Stage 7; historical imports do not create fictional custody. |
| Operation/Receipt | operationId, entityId/type, expectedRevision, payloadDigest, status, retry state, serverReceiptId | Operation payload immutable after enqueue; server uniqueness per project/operation. |
| AuditEvent | actorId/deviceId, entity/revision, action, previous/current digest, local time, server time, reason | Corrections and administrative baseline changes retain actor and reason. |

## Parameter vocabulary and legacy aliases

The machine-readable counterpart is [parameters.json](../../contracts/phase2/parameters.json). Header matching trims whitespace and compares case-insensitively, but does not use substring heuristics. Colliding aliases or multiple columns mapping to one parameter require user resolution. Raw column names remain in lineage.

| Canonical parameterId | Canonical unit/basis | Input aliases |
|---|---|---|
| ph | pH, no mass basis | `pH (standard units)`, `ph` |
| temperature_c | degC | `Temperature, water (deg C)`, `water_temp_c`, `temperature_c` |
| turbidity_ntu | NTU | `Turbidity (NTU)`, `turbidity_ntu` |
| dissolved_oxygen_mg_l | mg/L | `Oxygen, dissolved (mg/L)`, `Dissolved Oxygen (mg/L)`, `dissolved_oxygen_mg_l` |
| dissolved_oxygen_percent_sat | percent saturation | Both Oxygen/Dissolved Oxygen percent-saturation headers, `dissolved_oxygen_percent_sat`, `dissolved_oxygen_sat` |
| nitrate_mg_l_as_n | mg/L as N | `Nitrate, dissolved (mg/L as N)`, `nitrate_mg_l_as_n` |
| nitrite_mg_l_as_n | mg/L as N | `Nitrite, dissolved (mg/L as N)`, `nitrite_mg_l_as_n` |
| orthophosphate_mg_l_as_p | mg/L as P | `Orthophosphate, dissolved (mg/L as P)`, legacy `Phosphate, dissolved (mg/L as P)`, `orthophosphate_mg_l_as_p`, `phosphate_mg_l_as_p` |
| conductivity_us_cm | uS/cm | `Conductivity (uS/cm)`, `conductivity_us_cm` |
| depth_to_water_m | m | `Depth to water table (m)`, `depth_to_water_m`, `depth_to_water` |

The legacy phosphate alias is accepted for this repository with an explicit orthophosphate interpretation warning; it is not permission to treat arbitrary total phosphorus or generic phosphate as equivalent. The conductivity header does not establish temperature compensation or specific conductance: retain method/compensation as unknown until provided. NTU and FNU are not automatically interchangeable.

V1 approved conversions: degF to degC using `(F - 32) * 5 / 9`; ug/L to mg/L using `/1000` only with identical analyte and mass basis; mS/cm to uS/cm using `*1000`; feet to metres using `*0.3048`. Do not convert nitrogen species or mg/L as nitrate to mg/L as N implicitly. Preserve source value/unit and conversion version. Generic `nitrate`, `nitrite`, or `conductivity` columns require explicit mapping/unit selection unless imported through a known internal schema adapter.

No numeric regulatory thresholds are established by this contract. Import syntax failures and missing required identities are errors; scientifically extreme but finite readings are retained with flags. Instrument validity and environmental thresholds are separate versioned rules.

## Qualifiers and provenance

| Input | Stored meaning | Default analytical treatment |
|---|---|---|
| `7.20` | value 7.2, originalValue `7.20`, qualifier exact | Eligible only if other provenance/QA requirements are met. |
| `<0.02` | value null, qualifier lt, detectionLimit 0.02, originalValue retained | Display as censored; exclude from simple exact-value means unless a reviewed method is selected. |
| `>500` | value null, qualifier gt, detectionLimit 500 | Preserve lower-bound meaning; do not plot as exact 500 without labeling. |
| `ND` | value null, qualifier non_detect, detectionLimit null unless supplied | Not zero; unknown limit remains unknown. |
| Blank/NA/N/A/NULL/NaN | missing source cell; no measurement result generated | Count missing cells; retain source row. Literal numeric non-finite values in populated result fields are errors. |
| Provided imputation flag | provenance imputed plus method if supplied | Exclude from measured-only baseline and reporting eligibility. |
| No provenance evidence | provenance unknown | Show explicit label; excluded from measured-only analysis by default. |

Supported provenance values: `measured`, `imputed`, `unknown`. “Measured” requires a source declaration captured in the import receipt and does not imply reviewer approval. Mixed files can provide per-result `Provenance`; otherwise the chosen file-level default is recorded. All imported results initially have QA status `unreviewed`, regardless of provenance. They cannot be auto-submitted to WQX.

Supported source kinds: `historical_import`, `field_manual`, `instrument`, `provider_telemetry`, `calibration`. Forecasts use a distinct forecast record, not a measurement result. Original `FieldTechnician` text is retained as reported text; it does not map automatically to an authenticated account.

## Supported file layouts

**Wide:** one site/date row, optional coordinates, recognized parameter columns with units in headers, and optional provenance/method metadata. Each populated exact/censored/ND parameter produces one result. Unknown extra columns are retained in source metadata and shown for mapping. A history row with every parameter blank produces no result and an `EMPTY_MEASUREMENT_ROW` warning; its location can still be retained.

**Long:** columns `SiteID`, `Date`, `Parameter`, `Value`, `Unit`, with optional `Basis`, `Latitude`, `Longitude`, `Provenance`, `SourceRecordID`, `MethodID`, `ReplicateID`, and `DetectionLimit`. Parameter IDs are canonical or explicitly mapped. This form is used for mixed-unit data and per-result provenance. CSV and XLSX share the same normalized model.

**Locations:** `SiteID`, `Latitude`, `Longitude`, optional `Name`, `CRS`. A locations-only project is allowed after online publication but clearly shows no historical baseline. History can be added later.

Known identity/date/coordinate aliases include the existing `SiteID/Date/Latitude/Longitude`, `MonitoringLocationIdentifier/ActivityStartDate/ActivityLocation/LatitudeMeasure/ActivityLocation/LongitudeMeasure`, and cleaned `monitoring_location_id/activity_start_date/latitude/longitude` forms. Derived date/year/month/day-of-year columns are retained as metadata; they do not override the primary timestamp.

CSV: default UTF-8 with optional BOM, quoted commas/newlines, user-confirmed delimiter where non-comma data is detected. Reject broken quoting, duplicate/blank header names, and inconsistent row width. Offer encoding selection for non-UTF-8 input; never decode silently with errors ignored. A file-level syntax failure blocks activation; structured row/result issues may be excluded only through preview confirmation.

CSV.GZ: verify gzip integrity; hash original bytes and decompressed bytes; enforce streamed decompression limits before memory allocation grows unbounded. Reject truncated archives and other archive types.

XLSX: select SheetJS Community Edition in a worker, with a pinned reviewed artifact from its official distribution, bundled locally. Its documentation distinguishes cell raw values, formatted text, types, and formulas; retain them when identifying site IDs or dates. [SheetJS browser distribution](https://docs.sheetjs.com/docs/getting-started/installation/standalone/), [cell model](https://docs.sheetjs.com/docs/csf/cell/).

- Accept `.xlsx` only; reject encrypted/password-protected files, `.xls`, `.xlsm`, and non-workbooks with renamed extensions. Bound compressed bytes, expanded ZIP entries, worksheet dimensions, and normalized results.
- User chooses a history/results sheet and optional locations sheet; default suggestions `History` and `Locations` do not silently merge all sheets. Show hidden sheets explicitly and ignore them unless selected.
- Treat string IDs verbatim. For numeric IDs with a zero-padding format, preview displayed and underlying values and require a string-ID mapping decision; do not lose leading zeros automatically.
- Respect the workbook's 1900/1904 date system and cell number format; invalid serial dates (including the fictitious 1900 leap day) are errors. Excel dates have no timezone; confirm project timezone and date versus time precision.
- Do not execute formulas, macros, external links, or network queries. Formula cells in mapped fields require conversion to values in the source workbook before import; show the sheet/cell reference. A cached formula value is not automatically trusted as a current measurement.
- Empty/error cells remain distinguishable. Merged headers require user selection of a valid flat header row; do not infer arbitrary multi-level schemas.

## Validation, duplicate handling, and version changes

Issue severities: file blocker, row blocker, result blocker, conflict, warning. Every issue contains file/sheet/row/column, code, original value, explanation, and allowed resolution. Counters separately track source rows read, rows with results, accepted results, excluded rows/results, duplicate candidates, missing cells, locations, and unresolved conflicts; never compare row counts with normalized result counts as if equal.

Default duplicate behavior:

1. Same file/content hash and mapping version in the same project: show prior receipt and default to no-op. Same bytes with a new mapping create a proposed correction import, not silent repetition.
2. Different files: a unique source record/result ID, when present, is the identity anchor. Equal identity/equal payload is a duplicate; equal identity/different payload is a conflict.
3. Without source IDs: site, parameter, timestamp/precision, method, replicate ID, and source context identify candidates only. Even identical rows require an explicit skip/retain-as-replicate decision unless the complete file is an exact reimport. Same site/date does not prove duplication.
4. Coordinate disagreement: keep both source versions, require choose-existing/accept-new/explicit-alias-resolution, and audit the decision. Do not average coordinates. Blank coordinates do not overwrite known ones.

Default later import is additive with preview. Baseline replacement creates a new immutable dataset version and requires administrator confirmation after server validation. Old versions remain available for rollback and historical reports. Field results, pending operations, visits, samples, reviews, custody, and their site identities remain untouched. Rollback changes only the active baseline selection; it cannot erase previously published records or external submissions.

For exports, offer canonical long CSV plus locations and a manifest as the lossless default. Legacy wide export is opt-in and reports any loss of qualifiers, provenance, multiple same-day samples, units, or precision. Escape spreadsheet formula-injection strings in human-facing CSV exports; retain originals in the lossless package. Do not label a lossy legacy file as a complete backup.

## Rule authority and performance limits

Regulatory profiles require an authoritative source, version/effective date, jurisdiction/use/segment, complete formula/window/coverage definition, and named reviewer approval. Existing static “EPA/USGS” labels are migration hints, not an approved rule source.

The operating limits and measurable budgets are defined in [VERIFICATION.md](VERIFICATION.md). File parsing must stop at the smaller of configured limits and available storage. An error leaves the last ready project version intact, including if online publication succeeded but local download needs to resume.
