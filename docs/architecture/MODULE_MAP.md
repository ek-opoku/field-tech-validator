# Module Map & Discipline Pack Architecture (Phases D & E)

**Governance Rule:** FieldTech Pro 2.0 is a **single unified, modular platform**. Do **not** create 17 separate microservices, separate top-level repositories, or premature commercial editions. Cohesive capabilities share core infrastructure (storage, sync, `FieldGuard`, attachments, identity) and organize into clean feature domains.

---

## 1. Cohesive Feature Domain Grouping (Proposed)

| Domain Group | Proposed Modules Covered | Existing Reusable Code | Shared Infrastructure Dependencies | Key Boundaries, Limitations & Risks |
|---|---|---|---|---|
| **1. Core Verification (`FieldGuard`)** | `FieldGuard` (replaces `Ground-Truth-Guard`) | `utils/qc_guard.py`, `pages/1` 5-level checks, `chain_of_custody_report.py` red flags, `frontend/src/domain/models.ts` | Deterministic rule evaluator, audit events, revision store, parameter unit registry | **Conflict:** Phase 1 `SANITY_LIMITS` blocks real extreme events & `load_historical_bounds()` mismatches Oxygen/Phosphate headers. Must separate sanity vs. historical vs. regulatory rules. |
| **2. Field Operations (`FieldPlan`, `FieldCapture`, `FieldSafety`, `FieldLogistics`)** | `FieldPlan`, `FieldCapture`, `FieldSafety`, `FieldLogistics` | `pages/1_Field_Data_Collection.py` (Prep/Active), `frontend/src/data/repository.ts` (drafts, attachments, atomic saves) | Offline forms engine, Dexie drafts/observations, media store, checklist templates | **Safety Guardrail:** `FieldSafety` records JSAs/PPE/check-ins only—never certifies a site safe. **Risk:** Form data loss if browser storage is evicted without backups. |
| **3. Spatial & Assets (`FieldMap`, `FieldAssets`, `Digital Site Profiles`)** | `FieldMap`, `FieldAssets`, `Digital Site Profiles` | `Dashboard.py` (Mapbox), `utils/geo_helpers.py` (Haversine, OSRM, OR-Tools TSP), `data_wide_sites.csv`, `frontend` `locations` store | Offline vector tiles/PMTiles, GNSS metadata store, QR scanner, media gallery | **Defect:** `parse_sites_from_dataframe()` omits explicit `SiteID` priority; `(0.0, 0.0)` fallback. **Boundary:** Site profiles are evidence histories, never simulation digital twins. |
| **4. Calculations & Reporting (`FieldEngine`, `FieldReport`)** | `FieldEngine`, `FieldReport` | `contracts/phase2/parameters.json` (7 conversions), `cloud_analytics/chain_of_custody_report.py` (ReportLab), `Dashboard.py` stats | Unit conversion registry, formula provenance log, approved review states, PDF/XLSX/GeoJSON writers | **Hard Exclusion:** No `FieldModel`, no aquifer parameter estimation, no SWAT/MODFLOW/HEC-RAS/EPANET/QGIS exports. Only approved/reviewed revisions enter final CoC reports. |
| **5. Sync, Rescue & Interop (`FieldConnect`, `FieldRescue`)** | `FieldConnect`, `FieldRescue` | `gateway_sync/gateway_bridge.py`, `prepare_water_data.py`, `frontend/src/data/backup.ts`, Stage 1 `tests/fixtures/phase2/` | FastAPI `/api/v1`, PostgreSQL RLS, OIDC PKCE, S3 chunked uploads, Web Worker CSV/XLSX parser | **Debt:** Phase 1 `gateway_bridge.py` lacks per-record receipts; `prepare_water_data.py` strips `<`/`>`/`ND`; Stage 2 JSON backup capped at 50 MiB. |
| **6. Field Intelligence & Sensors (`FieldBrain`, `FieldVoice`, `FieldVision`, `FieldAcademy`, `FieldSensors`)** | `FieldBrain`, `FieldVoice`, `FieldVision`, `FieldAcademy`, `FieldSensors` | `pages/1` & `edge_app` (`pytesseract` OCR, Vosk STT, SOP parser, Web Speech TTS), `pages/5_Tutorial.py` | Capability detection, model manifest/checksum loader, SOP index, Web Bluetooth / native bridge | **Platform Risk:** iOS Safari lacks native Web Bluetooth & WebXR; mobile SLM inference unbenchmarked. Must remain 100% optional with deterministic manual fallbacks. |

---

## 2. Configuration-Driven Discipline Pack Architecture (Phase E — Proposed)

Rather than building separate apps for rural WASH, hydrology, boreholes, utilities, or stormwater, FieldTech Pro 2.0 will load **declarative Discipline Packs** into the unified core.

### Proposed Discipline Pack Manifest Contract (Conceptual)
```json
{
  "packId": "water-quality-sampling",
  "version": "1.0.0",
  "disciplines": ["Water quality monitoring", "Environmental monitoring"],
  "forms": ["grab-sample-v1", "sonde-calibration-v1"],
  "validationRuleSets": ["fieldguard-wq-base-v1"],
  "calculators": ["dilution-ratio", "percent-saturation-check"],
  "equipmentChecklists": ["multiparameter-sonde-kit", "preservation-ice-cooler"],
  "requiredEvidence": ["site-photo", "custody-transfer-signature"],
  "reportTemplates": ["chain-of-custody-pdf-v2"],
  "sopDocuments": ["usgs-field-sampling-sop"],
  "excludesModelingExports": true
}
```
- **Initial Priority Packs** (supported by `research/` opportunity ranking): (1) Water Quality & Environmental Sampling, (2) Hydrology & Stream Gauging, (3) Utility Asset Inspection, (4) Stormwater / Culverts / Bridge Hydraulics, (5) Groundwater & Boreholes (pumping-test field capture & drawdown only—no aquifer parameter estimation).
- **Remaining 11 Candidate Packs:** Water supply & sanitation; Wastewater & sanitation; Civil engineering & construction supervision; Irrigation & agricultural water; Dams & reservoirs; Surveying & field mapping; Coastal engineering; Erosion & sediment monitoring; Mine water & remediation; plus sub-sector variants.
- **Hard Rule:** Every pack undergoes automated validation rejecting any modeling-tool connector, inverse estimation formula, or simulation export template.
