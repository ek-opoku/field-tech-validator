# ADR-001: Repository Structure and Dual-Stack Coexistence

- **Date:** 2026-12-09
- **Status:** Accepted
- **Context:** The repository houses both an operational Phase 1 Python/Streamlit application (`Dashboard.py`, `pages/`, `utils/`, `edge_app/`, `gateway_sync/`, `cloud_analytics/`) and a Stage 2 React/TypeScript/Vite PWA foundation (`frontend/`), alongside research DOCX reports, verification tools, and historical proposals.
- **Problem Being Addressed:** Root-level clutter (research DOCX files, historical blueprints, utility scripts, and superseded files) obscured active entrypoints and risked confusing future developers and AI coding agents, while naive relocation of Streamlit pages or datasets would break active workflows and Stage 1 verification hashes.
- **Considered Alternatives:**
  1. Force an immediate monorepo restructure moving all Python code under `src/` and retiring Streamlit immediately.
  2. Leave all research, proposals, and scripts flat in the root directory.
  3. Perform a targeted, reversible reorganization separating `research/`, `archive/`, `scripts/`, and consolidated `docs/` while keeping active Phase 1 Streamlit entrypoints, root datasets, and `frontend/` in place.
- **Selected Approach:** Option 3 — preserve active Streamlit root entrypoints (`Dashboard.py`, `pages/`, `utils/`, `.streamlit/`, `edge_app/`, `gateway_sync/`, `cloud_analytics/`) and Phase 2 paths (`frontend/`, `contracts/phase2/`, `docs/phase2/`, `tools/phase2/`, `tests/fixtures/phase2/`), while isolating research reports in `research/`, utility scripts in `scripts/`, superseded materials in `archive/`, and governance docs in `docs/` + root `AGENTS.md`/`README.md`.
- **Rationale:** Maintains 100% compatibility with Streamlit multipage discovery, Stage 1 `verify_foundation.py` checksum paths, and existing developer launchers (`start_streamlit.bat`, `start_phase2.ps1`), while making the workspace clean and navigable.
- **Trade-offs:** Root still contains both Python modules and `frontend/` during the migration window rather than a pure single-language tree.
- **Consequences:** Dual-stack coexistence continues cleanly through Stage 14 cutover; no existing working features or Git history were disrupted.
- **Dependencies:** `PHASE_2_IMPLEMENTATION_PLAN.md`, `tools/phase2/verify_foundation.py`.
- **Conditions for Reconsideration:** After Stage 14 production cutover and formal deprecation of the Phase 1 Streamlit app, Python Phase 1 directories can be archived or relocated in a dedicated post-cutover cleanup.
