# Project Status, Configuration & Dependency Matrix (Phase J)

**Last Verified:** 2026-12-09 (Phase 0 Baseline)  
**Active Branch:** `chore/phase0-foundation-readiness` (branched from `main` at `f770af0`)

---

## 1. Implementation Status Summary

| Workstream | Status | Notes |
|---|---|---|
| **Phase 1 — Python / Streamlit Application** | **Operational (Legacy Active)** | `Dashboard.py` + 4 subpages (`1`, `3`, `4`, `5`), `edge_app/app.py`, `gateway_sync/gateway_bridge.py`, `cloud_analytics/chain_of_custody_report.py`. |
| **Phase 2 Stage 1 — Contracts & Fixtures** | **Completed (2026-10-09)** | `contracts/phase2/parameters.json`, `docs/phase2/`, 20 synthetic fixtures (`tests/fixtures/phase2/`), `verify_foundation.py` (108/108 checks pass). |
| **Phase 2 Stage 2 — PWA Foundation & Storage** | **Completed (2026-10-09)** | `frontend/` React 19 + TS + Vite + Workbox SW + Dexie v2 + Zod + SHA-256 backups (16 Vitest unit tests + `tsc` + Vite build pass; 22 Playwright tests verified in Stage 2). |
| **Phase 0 — Audit & Development Readiness** | **Completed (Current)** | Directory reorganized (`research/`, `archive/`, `scripts/`, `docs/`), `AGENTS.md`, `FieldGuard` naming alignment, `.env.example`, ADRs, research traceability. |
| **Phase 2 Stage 3+ & FieldTech Pro 2.0 Modules** | **Awaiting Approval / Proposed** | Stage 3 (first-start base-file import) is the next eligible stage in `PHASE_2_IMPLEMENTATION_PLAN.md`. |

---

## 2. Verified Runtime & Dependency Matrix

| Component | Verified Version / Source | Notes |
|---|---|---|
| **Python Runtime** | `Python 3.14.5` (`C:\Python314\python.exe`) | Note: `streamlit` CLI is invoked via `python -m streamlit` (not directly on Windows `PATH`). |
| **Python Dependencies** | `requirements.txt` (unpinned except `folium>=0.15.0`, `streamlit-folium>=0.17.0`, `plotly>=5.18.0`, `streamlit-geolocation>=0.0.10`) | Observed `Streamlit 1.56.0`, `python-docx 1.2.0`. Optional native binaries: Tesseract OCR (`pytesseract`) and Vosk offline model (`VOSK_MODEL_DIR`). |
| **Node.js & npm** | `Node v24.16.0`, `npm 11.15.0` | `frontend/package.json` requires `node >= 22.12.0`. Exact versions pinned in `frontend/package-lock.json`. |
| **Frontend Runtime Deps** | `react@19.3.0`, `react-dom@19.3.0`, `react-router-dom@7.18.4`, `dexie@4.4.6`, `dexie-react-hooks@4.4.0`, `workbox-*@7.4.1`, `zod@4.6.5`, `lucide-react@1.54.0` | Managed in `frontend/package.json`. |
| **Frontend Dev/Test Deps** | `typescript@7.0.2`, `vite@8.3.4`, `vite-plugin-pwa@2.0.0`, `vitest@5.0.3`, `fake-indexeddb@6.2.5`, `@playwright/test@1.64.0`, `prettier@3.9.9` | Builds emit a known non-blocking Vite/Workbox bundler deprecation warning noted in Stage 2 completion. |

---

## 3. Configuration, Paths & Startup Commands
- **Environment Template:** `.env.example` documents `APP_BRAND_NAME`, `APP_GUARD_ENGINE_NAME`, `CLOUD_INGEST_URL`, `EDGE_HMAC_SECRET`, `EDGE_HMAC_STRICT`, `VOSK_MODEL_DIR`, `SLACK_WEBHOOK_URL`, `SMTP_*`, and `EMAIL_TO`.
- **Portable Paths:** Phase 0 removed the hardcoded `D:\Projects\field-tech-validator\frontend` path from `frontend/README.md`. All Python modules resolve relative paths via `Path(__file__).resolve()` or working-directory defaults.
- **Persistent Data Locations:**
  - Phase 1: `data_wide_imputed.csv.gz` (baseline), `edge_app/inbox/` (queued CSVs), `gateway_sync/offline_buffer.csv`, `cloud_analytics/incoming/`, `cloud_analytics/reports/`, `cloud_analytics/.coc_state.json`.
  - Phase 2: Browser IndexedDB database `fieldtech-pro` (version 2) in origin storage (`http://127.0.0.1:5173` vs. `4173` have separate storage).
- **Commands:**
  - Phase 1 Streamlit: `start_streamlit.bat` or `python -m streamlit run Dashboard.py --server.port 8501`
  - Phase 2 Dev / Preview: `.\start_phase2.ps1` / `.\start_phase2.ps1 -Mode preview`
  - Verification: `python tools/phase2/verify_foundation.py`, `npm --prefix frontend test`, `.\frontend\node_modules\.bin\tsc.cmd --noEmit -p frontend\tsconfig.json`, `npm --prefix frontend run build`.
