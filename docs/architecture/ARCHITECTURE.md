# Architecture Overview — Current State & Proposed Evolution

## 1. Current Dual-Stack Architecture (Implemented Baseline)

### 1.1 Phase 1: Python / Streamlit Operational Suite (Active)
- **Entrypoint (`Dashboard.py`):** Wide-layout Streamlit multipage hub (port `8501`) loading `data_wide_imputed.csv.gz` (58,400 rows, 160 wells) with a 3-row synthetic fallback. Renders Active Trip donut charts, 10 parameter KPIs, Plotly `scatter_mapbox` spatial views, Daily/Weekly/Monthly trends with static EPA/USGS lines, and OLS correlations.
- **Field Workflow (`pages/1_Field_Data_Collection.py`):** 936-line glove-friendly UI divided into Trip Prep (route optimization via OSRM + Google OR-Tools Open-Ended TSP, parameter/compliance selection, `.txt`/`.md`/`.pdf`/`.docx` SOP parsing, optional Vosk STT) and Active Trip (0.5-mi Haversine geofence, Google Maps links, Web Speech TTS, Tesseract meter OCR, 5-level FieldGuard legacy validation, direct cloud POST or `edge_app/inbox/*.csv` + optional `.sig` HMAC).
- **Standalone Edge Form (`edge_app/app.py`):** Independent 6-column offline Streamlit form.
- **Gateway Sync (`pages/4_Gateway_Sync.py`, `gateway_sync/gateway_bridge.py`):** Validates exact headers & optional `.sig`, aggregates into `gateway_sync/offline_buffer.csv`, pushes 500-row JSON batches via HTTP POST, and supports USB CSV backup.
- **Chain of Custody (`pages/3_Chain_of_Custody.py`, `cloud_analytics/chain_of_custody_report.py`):** Deduplicates batches via `.coc_state.json`, generates ReportLab PDFs with batch SHA-256 digests and >250% LTA spike flags, and dispatches optional Slack/SMTP alerts.
- **Limitation:** Streamlit depends on an active WebSocket connection to a Python server; offline buffering writes to the server host's local filesystem (`edge_app/inbox/`), not true browser-local persistence across cellular dead zones.

### 1.2 Phase 2: React 19 Offline-First PWA Foundation (Stages 1–2 Implemented)
- **Client Shell (`frontend/`):** React 19.3 + TypeScript 7.0 + Vite 8.3 + React Router 7.18 + Workbox 7.4 (`injectManifest` in `frontend/src/sw.ts`).
- **Local Source of Truth (`frontend/src/data/`):** Dexie 4.4 over IndexedDB (`database.ts` v2) with 10 Zod-validated stores (`domain/models.ts`), atomic record+audit+outbox saves (`repository.ts`), multi-tab revision protection, raw recovery export, and SHA-256 JSON backups (`backup.ts`, 50 MiB limit pending Stage 3 streaming).
- **Contracts & Tooling (`contracts/phase2/`, `tools/phase2/`):** Canonical 10-parameter schema + 7 unit conversions (`parameters.json`), 20 synthetic import fixtures, and 108 automated Stage 1 checks.

---

## 2. Proposed FieldTech Pro 2.0 Target Architecture (Stages 3–14 — Proposed)

1. **Client-Authoritative PWA (`frontend/`):** Runs offline without any Python process. Uses Web Workers for heavy CSV/XLSX imports (Stage 3), IndexedDB/Dexie as field source of truth, capability-gated hardware/AI adapters, and foreground + reconnect sync.
2. **Shared Cloud Backend (`backend/` — Proposed Stage 5):** FastAPI + Pydantic + SQLAlchemy/Alembic + PostgreSQL (with Row-Level Security for Technician/Reviewer/Administrator RBAC) + private S3-compatible object storage behind one same-origin HTTPS `/api/v1` gateway, plus durable background workers for reports, connectors, and WQX submissions.
3. **Centralized Branding & Configuration:** Brand strings (`APP_BRAND_NAME=FieldTech Pro`, `APP_GUARD_ENGINE_NAME=FieldGuard`), theme tokens, and reusable logo/icon assets (`frontend/public/`) will be isolated in one config/theme module so future commercial rebranding never requires architectural refactoring.
4. **Incremental Migration:** Phase 1 Streamlit stays operational alongside Phase 2 until Stage 14 migration rehearsal and physical-device acceptance complete. Do not import Streamlit page modules into the FastAPI backend; extract pure Python domain logic into tested shared services if reused.
