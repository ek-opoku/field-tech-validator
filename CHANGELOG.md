# Changelog

All notable changes to **FieldTech Pro** are documented in this file.

## [Unreleased — Phase 0: Project Foundation & Development Readiness] - 2026-12-09
### Added
- Created authoritative root documentation: `AGENTS.md`, `README.md`, `CHANGELOG.md`, `CONTRIBUTING.md`, and `.env.example`.
- Established `research/` with `RESEARCH_INDEX.md` and `REQUIREMENTS_TRACEABILITY.md` linking documented Ghana, West Africa, U.S., and high-income fieldwork challenges to requirements.
- Consolidated `docs/product/`, `docs/architecture/`, `docs/decisions/` (ADRs 001–004), `docs/development/`, and `docs/reorganization/` (audit, reorganization report, archive manifest, verification report).
- Added Windows CMD launcher `start_streamlit.bat` and comprehensive system documentation `FieldTech_Pro_Comprehensive_Documentation.docx`.

### Changed
- Reorganized repository onto dedicated branch `chore/phase0-foundation-readiness` without altering `main` or existing uncommitted user edits.
- Moved `capture_screenshots.py` and `capture_screenshots_p2.py` to `scripts/` via `git mv`.
- Moved historical proposals, legacy `Handoff_Document.md`, `app_theme_old.py`, and `remove_emojis.py` into `archive/` (`archive/proposals/`, `archive/legacy/`).
- Moved empirical research `.docx` reports unaltered into `research/ghana-west-africa/` and `research/united-states-developed/`.
- Renamed active references from `Ground-Truth-Guard` to `FieldGuard` in `pages/5_Tutorial.py` and documented `utils/qc_guard.py` as the Phase 1 legacy FieldGuard module (preserving symbol compatibility).
- Replaced hardcoded machine path in `frontend/README.md` with relative `cd frontend` and expanded `.gitignore` for `.env.*`, Office lock files (`~$*`), runtime inbox/buffer/report files, and local AI model directories.
- Formalized exclusion of engineering modeling, simulation, parameter estimation, `FieldModel`, and model-specific exports (`SWAT`/`SWAT+`, `MODFLOW`, `HEC-RAS`, `HEC-HMS`, `EPANET`, `EPA SWMM`, `QGIS`).

## [Phase 2 — Stages 1 & 2 Foundation] - 2026-10-09
### Added
- **Stage 1:** Completed Phase 2 foundation docs (`docs/phase2/`), canonical parameter contract (`contracts/phase2/parameters.json`), baseline dataset profile (`docs/phase2/baseline-profile.json`), 20 synthetic fixtures (`tests/fixtures/phase2/`), and verification tooling (`tools/phase2/`, 108/108 checks passed).
- **Stage 2:** Implemented responsive React 19 + TypeScript + Vite + Workbox PWA shell (`frontend/`), Dexie/IndexedDB v2 repositories with Zod schemas, atomic record+outbox saves, multi-tab revision checks, SHA-256 validated JSON backup/restore (50 MiB limit), `start_phase2.ps1`, 16 Vitest unit tests, and 22 Playwright E2E tests.

## [Phase 1 — Streamlit FieldTech Pro Baseline] - 2026-05 to 2026-10
### Added / Changed
- Built `Dashboard.py` (Project Overview, Spatial Distribution Mapbox views, Time-Series with EPA/USGS thresholds, Correlation Explorer).
- Built `pages/1_Field_Data_Collection.py` (glove-friendly CSS, TSP routing via OSRM + OR-Tools, 5-level validation, Tesseract OCR, Vosk STT, Web Speech TTS, Field Technician tracking).
- Built `pages/3_Chain_of_Custody.py` & `cloud_analytics/chain_of_custody_report.py` (ReportLab PDFs with batch SHA-256 digests and Slack/SMTP alerts).
- Built `pages/4_Gateway_Sync.py`, `gateway_sync/gateway_bridge.py`, `edge_app/app.py`, and `pages/5_Tutorial.py`.
- Standardized Oxygen/Phosphate labels (`3ed3d11`), compliance selector placement (`ee9c5d8`), Field Technician attribution (`8737735`), and FieldTech Pro branding updates.
