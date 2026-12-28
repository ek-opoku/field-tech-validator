# FieldTech Pro

**FieldTech Pro** is an offline-first environmental and civil fieldwork platform designed to improve field data reliability, reduce operational errors, and streamline field-to-office reporting across the fieldwork lifecycle: **Prepare → Plan → Collect → Verify → Calculate → Document → Report → Manage**.

This repository currently contains:
1. **Phase 1 (Active Legacy System):** A working Python/Streamlit application suite (`Dashboard.py` and `pages/`) for analytics, TSP route planning, glove-friendly field sampling, **FieldGuard** (formerly *Ground-Truth-Guard*) 5-level QA/QC, offline CSV gateway buffering, and ReportLab Chain of Custody (CoC) PDF reporting.
2. **Phase 2 (Active Modernization Foundation — Stages 1–2 Complete):** An installable React 19 + TypeScript + Vite Progressive Web App (`frontend/`) backed by Dexie/IndexedDB v2 and Workbox (`sw.ts`), plus canonical data contracts (`contracts/phase2/`) and verification tooling (`tools/phase2/`). Stage 3 (first-start base-file import) awaits approval.

> **Scope Boundary:** FieldTech Pro is a practical fieldwork platform—not an engineering modeling or simulation tool. Hydrological, groundwater, hydraulic, or solute-transport modeling, parameter estimation, `FieldModel`, and model-specific exports (`SWAT`/`SWAT+`, `MODFLOW`, `HEC-RAS`, `HEC-HMS`, `EPANET`, `EPA SWMM`, `QGIS`) are explicitly excluded. See [OUT_OF_SCOPE.md](docs/development/OUT_OF_SCOPE.md).

---

## Quick Start

### 1. Run the Phase 1 Streamlit App (Port 8501)
Prerequisites: Python 3.12+ (verified on Python 3.14.5).
```bat
pip install -r requirements.txt
copy .env.example .env
start_streamlit.bat
```
Or directly from Windows CMD:
```bat
python -m streamlit run Dashboard.py --server.port 8501
```

### 2. Run the Phase 2 React PWA Foundation (Ports 5173 / 4173)
Prerequisites: Node.js 22.12+ (verified on Node v24.16.0). Run `npm ci` inside `frontend/` on a fresh checkout.
```powershell
.\start_phase2.ps1                # Development mode (http://127.0.0.1:5173)
.\start_phase2.ps1 -Mode preview  # Built offline practice PWA (http://127.0.0.1:4173)
```

### 3. Run Verification Checks
```powershell
python tools/phase2/verify_foundation.py
npm --prefix frontend test
.\frontend\node_modules\.bin\tsc.cmd --noEmit -p frontend\tsconfig.json
npm --prefix frontend run build
```

---

## Repository Structure

| Path | Purpose | Status |
|---|---|---|
| `Dashboard.py`, `pages/`, `utils/`, `app_theme.py` | Phase 1 Streamlit multipage app, OR-Tools/OSRM routing, FieldGuard legacy QA/QC | Active (Phase 1) |
| `edge_app/`, `gateway_sync/`, `cloud_analytics/` | Standalone edge form, offline CSV inbox/buffer sync bridge, ReportLab CoC generator | Active (Phase 1) |
| `frontend/` | Phase 2 React + TypeScript + Dexie + Workbox PWA foundation | Active (Stage 2 Complete) |
| `contracts/phase2/`, `docs/phase2/`, `tools/phase2/`, `tests/fixtures/phase2/` | Canonical parameter contract, Stage 1–2 ADRs/specs, 20 synthetic fixtures, verification scripts | Active (Stage 1–2) |
| `docs/` | Consolidated product, architecture, ADR, development, and Phase 0 audit docs | Active (Phase 0) |
| `research/` | Empirical field-problem research reports (Ghana/West Africa & U.S./High-Income) + traceability | Reference Evidence |
| `scripts/` | Utility scripts (`capture_screenshots.py`, `capture_screenshots_p2.py`) | Supporting Tools |
| `archive/` | Preserved historical proposals, superseded blueprints, and legacy scripts (read-only) | Archived |
| `AGENTS.md` | Authoritative instructions and scope guardrails for AI coding agents | Authoritative |

---

## Key Documentation
- **AI Agents & Contributors:** [AGENTS.md](AGENTS.md) · [CONTRIBUTING.md](CONTRIBUTING.md) · [CHANGELOG.md](CHANGELOG.md)
- **Product & Roadmap:** [Product Vision & Scope](docs/product/PRODUCT_VISION_AND_SCOPE.md) · [Feature Inventory](docs/product/FEATURE_INVENTORY.md) · [Roadmap](docs/product/ROADMAP.md) · [Phase 2 Plan](PHASE_2_IMPLEMENTATION_PLAN.md)
- **Architecture & FieldGuard:** [Architecture](docs/architecture/ARCHITECTURE.md) · [Module Map](docs/architecture/MODULE_MAP.md) · [FieldGuard Spec](docs/architecture/FIELDGUARD_SPECIFICATION.md) · [Offline Readiness](docs/architecture/OFFLINE_ARCHITECTURE.md) · [AI Readiness](docs/architecture/AI_ARCHITECTURE.md) · [Security & Data Governance](docs/architecture/SECURITY_AND_DATA_GOVERNANCE.md)
- **Development & Audit:** [Project Status](docs/development/PROJECT_STATUS.md) · [Technical Debt](docs/development/TECHNICAL_DEBT.md) · [Out of Scope](docs/development/OUT_OF_SCOPE.md) · [Development Handoff](docs/development/DEVELOPMENT_HANDOFF.md) · [Phase 0 Audit](docs/reorganization/REPOSITORY_AUDIT.md)
- **Research Evidence:** [Research Index](research/RESEARCH_INDEX.md) · [Requirements Traceability](research/REQUIREMENTS_TRACEABILITY.md)

---

## License
Licensed under the [Apache License, Version 2.0](LICENSE).
