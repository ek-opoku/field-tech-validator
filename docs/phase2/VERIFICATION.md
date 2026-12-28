# Stage 1 verification and Phase 2 acceptance targets

These targets define later tests. They are not measured performance claims. Runtime versions and physical devices used must be recorded with actual results. Browser automation can exercise Chromium/Firefox/WebKit paths but cannot replace physical iOS/Android persistence, permissions, suspension, or camera testing.

## Feature preservation matrix

| Current capability and source | Phase 2 commitment | Stage |
|---|---|---|
| Dashboard summaries, site/parameter filters, spatial comparison, daily/weekly/monthly trends and correlations in Dashboard.py | Preserve core views using the active shared project and explicit provenance filters; clearly label aggregation coverage. | 4 |
| Uploaded/predefined/manual sites and route ordering in pages/1_Field_Data_Collection.py and utils/geo_helpers.py | Preserve selection/manual sites/order, require real start location or explicit manual entry, cache route plan, label straight-line fallback. | 3–4 |
| Selected parameters, technician name, measurements, GPS and override controls | Preserve workflow with authenticated identity, durable drafts, source/accuracy, recorded override reasons, and separate local/server save state. | 4–6 |
| SOP TXT/MD/PDF/DOCX upload and text reference | Preserve prepared text/reference access; parse PDF/DOCX during online preparation if browser extraction is unsuitable. Retain original and version. Scanned PDFs need an explicit OCR result, not empty success. | 4; richer retrieval 10 |
| Meter-photo OCR suggestions | Preserve photo capture and reviewed suggestions where validated; no automatic save from recognition. Optional OCR readiness must be explicit. | 4 |
| Vosk dictation and speech-synthesis SOP reading | Retain optional assistance goal; provide typed/manual fallback across all devices. Do not call platform voices or browser dictation offline without testing the exact device. | 4, 10 |
| CSV buffering, sync view, manual retry, emergency export | Preserve outcomes with transactional outbox, receipts, conflicts, backup and recoverable errors. | 2, 5 |
| Trip/batch PDF report and anomaly flags | Preserve export/report utility and improve traceability; signed/custody approval claims require actual supporting records. | 7 |
| Tutorial | Replace server-offline claims with accurate online setup and prepared offline workflow; include import guidance and recovery. | 4, 14 |

## Known baseline defects and limitations

Source review found the following; none were fixed in Stage 1 and the legacy application was not executed for this review.

1. `Dashboard.py` uses a fixed baseline and substitutes dummy data when absent.
2. `parse_sites_from_dataframe` lacks an explicit `SiteID` alias, while uploads advertise that header; substring heuristics and first-row deduplication hide ambiguity.
3. Parameter aliases differ between raw files, dashboard renaming, and historical-bound code. The processed CSV uses `orthophosphate_mg_l_as_p`, whereas the current cleaning script produces `phosphate_mg_l_as_p`.
4. Cleaning strips inequality qualifiers and converts ND to missing, losing scientifically meaningful information.
5. `edge_app/app.py` emits six columns; the field page emits sixteen; the default baseline has thirteen. The gateway requires exact header equality. Existing representations cannot safely share one enforced header sequence.
6. Buffered batches can be posted again after partial success; there is no per-operation receipt in the client contract. Auto-sync suppresses exceptions.
7. New missing coordinates can become 0/0, and GPS truthiness checks reject legitimate zero components. These are not behavior to preserve.
8. Route calculation makes an online public OSRM request, and fallback straight-line distances do not establish traversable road routes.
9. `run_all.py` points to missing `cloud_analytics/app.py`; `gateway_sync/app.py` is effectively empty. The existing launcher is not a trustworthy Phase 2 deployment contract.
10. Tutorial wording overstates offline operation and report authority. A remote Streamlit server is still needed for page logic.

## Measurable acceptance budgets

Default supported envelope: 100,000 source rows, at most 1,000,000 normalized results, 1,000 sites, 50 MiB compressed/input file, 100 MiB expanded text/XML across selected input. Enforce all limits, not just the first one reached. XLSX memory overhead must be measured before claiming the maximum supported size on mobile.

Physical reference devices are proposed in STAGE_1_FOUNDATION.md; iPhone/iPad Safari and Android Chrome are mandatory mobile coverage. Phone layouts must work at 360 CSS pixels wide and landscape; laptop workflows at 1280 pixels and above. Primary touch targets at least 48 CSS pixels, with no hover-only or drag-only critical interactions.

| Operation | Target | Measurement method and later gate |
|---|---|---|
| Prepared offline cold launch | Usable project home within 3 seconds at p95 | 20 force-close/relaunch trials per reference mobile/browser configuration, Stage 2/14. |
| Durable field save | Commit and visible local receipt within 250 ms at p95, excluding photo bytes | 100 sequential saves against representative populated DB; verify retained IDs after restart, Stage 2/4. |
| History query | One site's one parameter/year view within 1 second at p95 | Indexed query at supported result count; downsample display without changing stored data, Stage 4. |
| Representative import | 58,400 wide rows / 525,600 populated results parsed, validated, and staged within 60 seconds | Excludes network/user decision time; measure baseline CSV/GZ and equivalent XLSX on physical mobile, Stage 3/14. |
| Maximum-size import | Complete local staging within 120 seconds; incremental extra JS heap target under 200 MiB | Capture memory where browser permits; otherwise report OS/process memory and no crash/eviction separately. Reject safely rather than claiming unsupported capacity, Stage 3/14. |
| Import responsiveness | Progress visible at least once/second and cancellation acknowledged within 2 seconds | Worker import and cancellation under maximum workload; no UI deadlock, Stage 3. |
| Online setup publication | Progress at least once/second; restart/resume by import ID | Transfer measured separately; no fixed duration across unknown networks, Stage 5. |
| Metadata sync | At least 100 result operations/second for 5,000 operations on controlled 10 Mbps / 100 ms RTT link | Excludes attachments, sustained server/client test and replay after timeout, Stage 5. |
| Offline endurance | Seven-day prepared trip; 1,000 field results and 200 MiB attachments | Controlled date/lease tests plus physical multi-day trial, Stage 14. No guarantee that OS will run closed-app tasks. |
| Storage recovery | Zero loss of previously committed records following simulated quota/interruption faults | Compare ID/hash/counts before/after; browser/site-data deletion still requires external backup, Stages 2–5. |

Failure to meet these targets requires optimization or an explicitly reviewed supported-limit change; do not quietly mark performance acceptance passed. The user has not specified exact field volume or a required duration beyond the engineering default.

## Required scenario groups

- **Import:** every fixture in `tests/fixtures/phase2/manifest.json`, concurrent imports, unknown units/columns, exact reimport with CSV/GZ, larger synthetic datasets, insufficient quota, canceled staging, server-commit/local-activation interruption, and same-project second-device download.
- **Persistence:** committed reading plus outbox are atomic, drafts restart, multi-tab migration conflict, old backup restore, future schema rejection, corrupt backup, and attachment checksum failure.
- **Synchronization:** lost response after server commit, duplicate operation IDs with changed payload, partial rejection, expired session, project authorization mismatch, concurrent review edits, and foreground sync without background APIs.
- **Workflow:** initialize online, prepare offline, airplane-mode collect, suspend/restart, end trip, reconnect, reviewer correction, report lineage, and CSV backup.
- **Device:** Safari/iOS tab and installed mode, Android tab and installed mode, desktop browsers, permission denial, storage persistence refusal, device lock, orientation change, and camera fallback.

## Stage 1 checks only

Use `tools/phase2/verify_foundation.py` to verify actual source hashes, fixture hashes/structure, selected fixture semantics, parameter coverage for supplied headers, and document links. This does not run future PWA/importer/sync behavior. Stage 3 must turn expected fixture outcomes into tests against the implemented importer, including formula/cell handling through the selected JavaScript parser.

Do not install the future application stack merely to check these documentation/fixture artifacts. Do not run cloud uploads or alter source measurements during Stage 1.
