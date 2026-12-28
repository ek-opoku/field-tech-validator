# Feature Inventory — Current Implementation vs. Proposed FieldTech Pro 2.0

Every capability below is tagged with its exact implementation state to prevent confusing planned FieldTech Pro 2.0 concepts with working features.

## 1. Current Application Features (Phase 1 — Python / Streamlit)

| Feature | Status | Source Location | Technical Summary & Notes |
|---|---|---|---|
| **Executive Dashboard & Trip Tracker** | **Implemented** | `Dashboard.py` (Tab 1) | Active trip donut chart, completed/remaining site counts, `Resume Data Collection` switch, current trip averages, global means across 10 water quality parameters from `data_wide_imputed.csv.gz` (58,400 rows, 160 sites; 3-row dummy fallback if missing). |
| **Spatial Distribution Mapbox Explorer** | **Implemented** | `Dashboard.py` (Tab 2) | `scatter_mapbox` (`carto-positron`), date filter, site-level mean aggregation, 10 distinct parameter colorscales, optional side-by-side 2-parameter view. |
| **Time-Series & Correlation Explorer** | **Implemented** | `Dashboard.py` (Tab 3) | Multi-site filter, Daily/Weekly/Monthly aggregation, area/line charts with static EPA/USGS threshold overlays, OLS scatter correlation (5,000-row sample cap). |
| **Field Trip Prep & TSP Route Optimizer** | **Implemented** | `pages/1_Field_Data_Collection.py`, `utils/geo_helpers.py` | CSV site upload / baseline load / manual site entry, `streamlit_geolocation` start point, Google OR-Tools Open-Ended TSP (`OSRM` road matrix online, Haversine offline fallback), parameter checklist, compliance selector, technician gate. |
| **Glove-Friendly Active Data Collection** | **Implemented** | `pages/1_Field_Data_Collection.py` | 80px touch inputs/buttons, Google Maps navigation link, 0.5-mile Haversine geofence check, tabbed Physical/Chemical/Nutrients forms, direct cloud POST with offline CSV fallback. |
| **FieldGuard (Legacy 5-Level QA/QC)** | **Implemented (Legacy)** | `utils/qc_guard.py`, `pages/1_Field_Data_Collection.py` | Level 1 hard sanity limits, Level 2 site historical min/max/avg, Level 3 static compliance standards, Level 4 `navigator.vibrate` haptics, Level 5 override gatekeeper (`EdgeQCFlags`). Known Oxygen/Phosphate header mismatch in `load_historical_bounds()`. |
| **Meter Photo OCR** | **Partially Implemented / Optional** | `pages/1_Field_Data_Collection.py`, `edge_app/app.py` | `st.camera_input` + `Pillow` + `pytesseract` + 6-param regex extraction (`parse_meter_ocr`). Gracefully reports missing dependencies if Tesseract is absent. |
| **Voice Dictation & SOP Read-Aloud** | **Partially Implemented / Optional** | `pages/1_Field_Data_Collection.py`, `edge_app/app.py` | SOP `.txt`/`.md`/`.pdf`/`.docx` parsing; browser `window.speechSynthesis` TTS; optional offline Vosk STT requiring external `VOSK_MODEL_DIR` weights. |
| **Offline CSV Inbox & Gateway Sync** | **Implemented (with known gaps)** | `pages/4_Gateway_Sync.py`, `gateway_sync/gateway_bridge.py` | Writes `edge_app/inbox/*.csv` (+ optional HMAC `.sig`), sweeps into `gateway_sync/offline_buffer.csv`, 10s `st_autorefresh` or CLI polling, 500-row JSON batch POST, USB CSV backup. Lacks per-record receipts. |
| **Chain of Custody (CoC) PDF Reporting** | **Implemented** | `pages/3_Chain_of_Custody.py`, `cloud_analytics/chain_of_custody_report.py` | Mid-trip or batch incoming (`cloud_analytics/incoming/`) ReportLab PDFs with batch SHA-256, 16-char Report ID, >250% LTA spike red flags, `.coc_state.json` dedup, optional Slack & SMTP email delivery. |
| **Interactive 9-Step Tutorial** | **Implemented** | `pages/5_Tutorial.py`, `assets/tutorial_*.png` | Stateful onboarding guide updated to reference `FieldGuard`. |
| **Standalone Edge App** | **Implemented (Separate)** | `edge_app/app.py` | Simplified 6-column offline entry form; schema differs from 16-col `pages/1` & `chain_of_custody_report.py`. |

---

## 2. Phase 2 PWA Foundation Features (Stages 1 & 2 Complete)

| Feature | Status | Source Location | Technical Summary & Notes |
|---|---|---|---|
| **Installable React 19 PWA Shell** | **Implemented (Stage 2)** | `frontend/src/app/App.tsx`, `frontend/src/sw.ts` | Responsive mobile/desktop shell, Workbox `injectManifest` offline app-shell caching, explicit safe SW update prompt, practice vs. production build gating. |
| **Dexie/IndexedDB v2 Local Repositories** | **Implemented (Stage 2)** | `frontend/src/data/database.ts`, `repository.ts`, `domain/models.ts` | 10 Zod-validated project-scoped stores (`projects`, `locations`, `observations`, `drafts`, `operations`, `auditEvents`, `datasets`, `imports`, `attachments`, `receipts`), atomic saves, multi-tab revision protection, raw recovery export. |
| **SHA-256 Project Backup & Restore** | **Implemented (Stage 2)** | `frontend/src/data/backup.ts` | Verified manifest, record/attachment SHA-256 checksums, atomic restore, conflict abort. Current in-memory JSON cap: 50 MiB (Stage 3 adds streaming recovery). |
| **Canonical Parameter & Fixture Contract** | **Implemented (Stage 1)** | `contracts/phase2/parameters.json`, `tests/fixtures/phase2/`, `tools/phase2/` | 10 canonical parameter IDs, aliases, 7 unit conversions, 20 synthetic CSV/GZ/XLSX edge-case fixtures, 108 automated Stage 1 checks. |

---

## 3. Proposed FieldTech Pro 2.0 Capabilities (Not Yet Implemented)

All items below are **Proposed** (require Stage 3+ approval; no implementation started in Phase 0):

| Proposed Module | Domain Group | Core Proposed Scope | Existing Reusable Foundation |
|---|---|---|---|
| **FieldGuard** *(approved name)* | Shared Core Verification | 8+ validation layers, provenance, calibration drift, sample custody/holding times, cryptographic integrity, audit trails, pre-departure completeness | `utils/qc_guard.py`, `frontend/src/domain/models.ts`, `chain_of_custody_report.py` |
| **FieldPlan** | Planning & Ops | Campaign/trip planning, schedules, equipment/PPE checklists, personnel & readiness gates | `pages/1_Field_Data_Collection.py` (Prep), `utils/geo_helpers.py` |
| **FieldCapture** | Core Data Capture | Discipline-driven dynamic/conditional forms, timestamps, GPS, media attachments, digital signatures, auto-save/crash recovery | `pages/1_Field_Data_Collection.py`, `frontend/src/data/repository.ts` |
| **FieldMap** | Geospatial | Offline tile/vector maps, GNSS accuracy capture, CRS transforms, point/line/polygon capture, GeoJSON/GeoPackage I/O | `Dashboard.py` (Tab 2), `utils/geo_helpers.py` |
| **FieldEngine** | Practical Calculations | Deterministic unit-checked field calculators (discharge, drawdown, dilutions, geometry, stats) with formula provenance | `contracts/phase2/parameters.json` (7 conversions) |
| **FieldReport** | Reporting & Exports | Traceable PDF/DOCX/XLSX/CSV/GeoJSON exports linked to approved review revisions and CoC records | `cloud_analytics/chain_of_custody_report.py` |
| **FieldConnect** | Sync, Auth & APIs | FastAPI + PostgreSQL RLS, OIDC PKCE, idempotent UUID sync, delta cursors, conflict UI, LIMS/CMMS/WQX integrations | `frontend/src/data/backup.ts`, `gateway_sync/gateway_bridge.py` |
| **FieldAssets** & **Digital Site Profiles** | Asset Management | QR/unique asset inventories, condition/defect logs, corrective actions, evidence-based site histories (no digital-twin simulation) | `data_wide_sites.csv`, `frontend` `locations` store |
| **FieldSensors** | Instrument Integration | Capability-gated BLE/USB/serial sondes, flow/level loggers, external GNSS/RTK, calibration tracking, manual fallback | None (Stage 8 / 12 gated) |
| **FieldSafety** | Safety Support | Risk assessments, JSA/PPE/confined-space checklists, check-in/out, incidents (never certifies site safety) | None (Proposed) |
| **FieldBrain** | Local/Optional AI Assist | Deterministic offline SOP search first; benchmarked local RAG/SLM citations & guidance | SOP parser in `pages/1_Field_Data_Collection.py` |
| **FieldVoice** | Voice Interaction | Offline STT, structured measurement extraction with human confirmation, voice notes | Vosk integration in `pages/1_Field_Data_Collection.py` |
| **FieldVision** | Visual Intelligence | Meter/gauge OCR, QR/barcode scan, geotagged/annotated defect photos, repeated photo comparison | `pytesseract` OCR in `pages/1_Field_Data_Collection.py` |
| **FieldRescue** | Historical Digitization | Legacy spreadsheet/notebook/scanned table recovery with original evidence preservation | `prepare_water_data.py`, Stage 3 base-file importer |
| **FieldAcademy** & **FieldLogistics** | Knowledge & Operations | Offline SOP/training libraries, equipment/consumables/vehicle/sample-shipping tracking | `pages/5_Tutorial.py` |

### Proposed Configuration-Driven Discipline Packs (Phase E — Proposed)
16 candidate discipline packs share one configuration schema (forms, rules, calculators, SOPs, templates, safety checklists) without separate apps or modeling workflows: *Water supply & sanitation; Hydrology & surface water; Hydrogeology & boreholes; Water quality & environmental sampling; Water distribution & utility ops; Wastewater & sanitation; Stormwater & drainage; Culverts & hydraulic structures; Civil engineering & construction supervision; Environmental monitoring & compliance; Irrigation & agricultural water; Dams & reservoirs; Surveying & field mapping; Coastal engineering; Erosion & sediment monitoring; Mine water & environmental remediation.*
