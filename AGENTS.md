# AGENTS.md — Authoritative AI Coding Agent Instructions

This file is the primary operational contract for AI coding agents working in `field-tech-validator` (**FieldTech Pro**). Follow it without relying on prior chat transcripts.

## 1. Official Project Identity & Branding Policy
- **Working Product Name:** `FieldTech Pro`
- **Next-Generation Initiative:** `FieldTech Pro 2.0`
- **Data Quality, Verification & Integrity Engine:** `FieldGuard` (officially replaces `Ground-Truth-Guard`)
- **Retired Names:** Do **not** use `Tektar`, `Tektar Pro`, or `FieldTechValidator` for new code, UI strings, or active docs.
- **Commercial Rebranding:** Deferred until MVP or later maturity. Centralize branding strings, app metadata, and reusable brand assets in config/constants so future rebranding requires minimal code churn.

## 2. Product Vision & Target Scope
FieldTech Pro is an offline-first professional fieldwork and field operations platform supporting the practical fieldwork lifecycle:
**Prepare → Plan → Collect → Verify → Calculate → Document → Report → Manage**.

- **Target Sectors:** Water supply & sanitation, civil engineering, environmental engineering, hydrology, hydrogeology, infrastructure inspection, construction supervision, environmental monitoring, water quality monitoring, surveying & geospatial fieldwork, water/wastewater utilities, irrigation & agricultural water, and stormwater & drainage.
- **Unified Platform Rule:** Build a single unified, modular architecture capable of serving individuals, consultants, small teams, researchers, utilities, agencies, NGOs, and large infrastructure organizations. Do **not** split into separate commercial editions, duplicated codebases, or billing/licensing modules.

## 3. Mandatory Scope Exclusions (Hard Guardrails)
FieldTech Pro is a **practical fieldwork platform**, **NOT** an engineering modeling, numerical simulation, or parameter estimation platform. **Never** implement, propose in active roadmaps, or reintroduce under alternate names:
- Hydrological, groundwater, hydraulic, hydrodynamic, numerical environmental, watershed, flood inundation, water-distribution network, or solute transport modeling/simulation.
- Model development, model calibration, sensitivity analysis, model optimization, inverse modeling, or aquifer/hydraulic/hydrological parameter estimation (e.g., hydraulic conductivity, transmissivity, storativity).
- Model-specific input file preparation, calibration dataset preparation, observed-vs.-simulated comparison, or dedicated export pipelines for **SWAT**, **SWAT+**, **MODFLOW**, **HEC-RAS**, **HEC-HMS**, **EPANET**, **EPA SWMM**, **QGIS**, or similar modeling/GIS analysis platforms.
- The previously proposed `FieldModel` module (explicitly excluded).
- Autonomous site-safety certification or hazardous-work authorization (`FieldSafety` documents checklists/assessments only; it must never certify a site as safe).

**Permitted within scope:**
- Practical field calculations (`FieldEngine`): unit conversions, direct flow/discharge, water level differences, pumping-test drawdown (without aquifer parameter estimation), distance/area/volume, elevation/slope, sample dilution, descriptive stats, instrument accuracy/variability checks, and threshold checks.
- Field geospatial capabilities (`FieldMap`): GPS/GNSS collection, offline maps, navigation, geotagged observations, asset mapping, CRS transforms, spatial validation, accuracy logging, point/line/polygon capture, and generic imports/exports (`CSV`, `XLSX`, `JSON`, `GeoJSON`, `GeoPackage`).
- Practical field AI (`FieldBrain`, `FieldVoice`, `FieldVision`): local/optional cloud SLMs, offline STT, OCR, computer vision, RAG, structured extraction, anomaly detection, image/evidence classification, and workflow guidance—evaluated so predictive features never smuggle in excluded modeling/parameter estimation.

## 4. Document Authority Hierarchy
When documents disagree, follow this strict precedence (highest to lowest):
1. `AGENTS.md`, `docs/product/PRODUCT_VISION_AND_SCOPE.md`, and `docs/development/OUT_OF_SCOPE.md` (authoritative identity & scope rules).
2. Accepted ADRs in `docs/decisions/` and Stage 1–2 contracts in `docs/phase2/` & `contracts/phase2/`.
3. Active implementation (`Dashboard.py`, `pages/`, `utils/`, `frontend/`) and `PHASE_2_IMPLEMENTATION_PLAN.md` (for Stage 1–14 execution status).
4. Empirical research in `research/` and `research/REQUIREMENTS_TRACEABILITY.md`.
5. `archive/` (`archive/proposals/` and `archive/legacy/`) — **read-only historical context**; contains retired terminology (`Ground-Truth-Guard`) and excluded ideas (`FieldModel`) that must not override Tier 1.

Always distinguish **Implemented**, **Partially Implemented**, **Proposed**, **Experimental**, **Deprecated**, **Out-of-Scope**, and **Pending Approval** states. Never claim proposed features or unverified tests as completed.

## 5. Current Dual-Stack Architecture & Entrypoints
The repository is currently in **Phase 0 (Foundation & Readiness)** with two coexisting stacks during migration:
- **Phase 1 (Active Legacy Python/Streamlit):**
  - `Dashboard.py` — Main Streamlit multipage entrypoint (port `8501`).
  - `pages/1_Field_Data_Collection.py` — Trip Prep & Active Trip collector, TSP routing, 5-level FieldGuard (`utils/qc_guard.py`), Tesseract OCR, Vosk STT, Web Speech TTS.
  - `pages/3_Chain_of_Custody.py` & `cloud_analytics/chain_of_custody_report.py` — ReportLab CoC PDFs + optional Slack/SMTP alerts.
  - `pages/4_Gateway_Sync.py` & `gateway_sync/gateway_bridge.py` — Inbox CSV validation, HMAC-SHA256 `.sig` check, `offline_buffer.csv`, HTTP JSON batch sync.
  - `pages/5_Tutorial.py` — 9-step stateful onboarding walkthrough using `assets/tutorial_*.png`.
  - `edge_app/app.py` — Standalone simplified 6-column offline edge app.
  - `utils/geo_helpers.py` & `utils/qc_guard.py` — Geospatial/OR-Tools TSP routing & FieldGuard rule engine.
- **Phase 2 (Active React/TypeScript PWA — Stages 1 & 2 Complete, Stage 3 Awaiting Approval):**
  - `frontend/src/` — React 19.3, TypeScript 7.0, Vite 8.3, Workbox 7.4 (`sw.ts`), Dexie 4.4 (`data/database.ts`, `repository.ts`, `backup.ts`), Zod 4.6 (`domain/models.ts`).
  - `contracts/phase2/parameters.json` — Canonical 10-parameter IDs, aliases, and 7 unit conversions.
  - `docs/phase2/`, `tools/phase2/`, `tests/fixtures/phase2/` — Stage 1–2 contracts, profiler, fixture builder, and 108-check verifier.

## 6. Setup, Run, Build & Test Commands
- **Python runtime:** Python `3.14.5`; dependencies in `requirements.txt`. Copy `.env.example` to `.env` if configuring sync/Vosk/notifications (never commit `.env`).
- **Run Phase 1 Streamlit (Windows CMD):** `start_streamlit.bat` or `python -m streamlit run Dashboard.py --server.port 8501`
- **Run Phase 2 PWA (PowerShell):** `.\start_phase2.ps1` (dev: `http://127.0.0.1:5173`) or `.\start_phase2.ps1 -Mode preview` (offline SW test: `http://127.0.0.1:4173`)
- **Stage 1 Foundation Checks:** `python tools/phase2/verify_foundation.py`
- **Frontend Unit Tests (Vitest):** `npm --prefix frontend test`
- **Frontend Type Check:** `.\frontend\node_modules\.bin\tsc.cmd --noEmit -p frontend\tsconfig.json`
- **Frontend Builds:** `npm --prefix frontend run build` (production) / `npm --prefix frontend run build:practice` (sandbox)
- **Frontend E2E (Playwright):** `npm --prefix frontend run test:e2e`

## 7. Coding, Naming & Module Conventions
- **Python:** Preserve existing Streamlit multipage naming (`pages/N_Name.py`) and backward-compatible public signatures in `utils/qc_guard.py` and `utils/geo_helpers.py`. Do not import Streamlit page modules into future backend services.
- **TypeScript / React:** Strict TypeScript (`tsconfig.json`), Zod schema validation at storage/import boundaries (`frontend/src/domain/models.ts`), all IndexedDB writes encapsulated in `frontend/src/data/` repositories (never write Dexie tables directly from UI components).
- **Module Boundaries:** Keep Phase 2 capabilities grouped into cohesive domain modules (`app`, `domain`, `data`, `features`, `workers`, `sync`), not 17 separate microservices or top-level repos. Shared verification belongs in `FieldGuard`.
- **Paths & Secrets:** Use relative/repo-root-resolved paths (`Path(__file__).resolve()`), never hardcoded machine-specific paths. Never commit secrets, `.env` files, personal field data, or large AI model weights.

## 8. Non-Negotiable FieldGuard Data Integrity Principles
1. Never fabricate field observations.
2. Never silently alter original measurements (preserve `originalValue`, qualifiers `<`/`>`/`ND`, units, and detection limits).
3. Preserve original raw evidence (photos, audio, source imports, raw CSVs).
4. Maintain explicit correction and revision histories (`supersedesId`, audit events) rather than silent overwrites.
5. Record measurement provenance (`measured`, `imputed`, `unknown`) and source kind (`historical_import`, `field_manual`, `instrument`, `provider_telemetry`, `calibration`).
6. Clearly distinguish observed, imported, calculated, and AI-generated content.
7. Document uncertainty, GPS accuracy, calibration state, and rule overrides.
8. Require human verification/confirmation for overrides, OCR/voice extraction, and regulatory review.
9. Use deterministic validation for critical safety, sanity, and compliance checks—never rely on LLM guesses for hard QA gates.
10. Maintain traceable transformations and calculations (formulas, units, inputs, versions).
11. Treat SHA-256 hashes or ledger anchors as tamper-evidence of record integrity after capture, **not** proof that a field reading was physically accurate.

## 9. Offline-First & AI Architectural Requirements
- Core field capture, validation, calculations, and SOP lookup must work without internet and without a running Python server in Phase 2.
- All AI capabilities must degrade gracefully: if local SLM/STT/OCR models are unavailable or unsupported on a device, manual workflows and deterministic keyword/SOP search must remain 100% functional.
- Keep model weights outside Git with versioned manifest + SHA-256 verification.

## 10. Known Technical Limitations (Do Not Conceal or Rely On)
- Phase 1 has schema mismatches across `edge_app/app.py` (6 cols), `data_wide_imputed.csv.gz` (13 cols), and `pages/1_Field_Data_Collection.py` / `chain_of_custody_report.py` (16 cols), plus Oxygen/Phosphate header drift in `load_historical_bounds()`.
- `run_all.py` references a missing `cloud_analytics/app.py`; `gateway_sync/app.py` is a 2-byte stub.
- Phase 2 Stage 2 portable JSON backups in `frontend/src/data/backup.ts` are capped at 50 MiB in memory; Stage 3 must introduce bounded-memory streaming recovery before large historical imports activate.

## 11. Definition of Done & Rules for Destructive Changes
A task is done only when: (1) scope exclusions are respected, (2) affected tests/builds/type-checks are actually executed and pass (or gaps are explicitly reported), (3) documentation reflects real implementation status, and (4) `git diff` is reviewed.
**Always obtain explicit user approval before:** permanent file deletion, framework/language migrations, database schema breaking changes, public API contract changes, removing working features, or changing product scope/branding.
