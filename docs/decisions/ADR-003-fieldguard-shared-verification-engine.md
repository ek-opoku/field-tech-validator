# ADR-003: FieldGuard as Shared Verification Engine (Replacing Ground-Truth-Guard)

- **Date:** 2026-12-09
- **Status:** Accepted (Official Identity & Principles) / Proposed (Service Extraction in Stages 4–7)
- **Context:** Phase 1 implements validation under the working name `Ground-Truth-Guard` split across `utils/qc_guard.py`, `pages/1_Field_Data_Collection.py`, `edge_app/app.py`, and `cloud_analytics/chain_of_custody_report.py`.
- **Problem Being Addressed:** Validation logic is currently duplicated with inconsistent parameter aliases and mixes physical impossibility checks with operational limits, while Phase 2 requires a unified verification engine covering plausibility, provenance, calibration drift, custody, and audit trails.
- **Considered Alternatives:**
  1. Rename Python files/functions immediately (`qc_guard.py` → `fieldguard.py`), risking broken imports and unrequested Phase 1 rewrites.
  2. Adopt `FieldGuard` as the official brand/architecture name immediately across active docs and UI (`pages/5_Tutorial.py`), preserve Phase 1 symbol compatibility, and implement `FieldGuard` as an independent shared verification layer in Phase 2 (`frontend/src/domain/` + backend validation service).
- **Selected Approach:** Option 2 — official rename to `FieldGuard` with safe backward-compatible Phase 1 preservation and shared-service design for FieldTech Pro 2.0.
- **Rationale:** Eliminates naming confusion without destabilizing working Phase 1 code, while establishing clear architectural ownership for deterministic QA/QC and integrity verification.
- **Trade-offs:** Legacy Phase 1 module filenames (`utils/qc_guard.py`) and column `EdgeQCFlags` retain their historical identifiers until Phase 1 retirement.
- **Consequences:** All active specs and tutorials reference `FieldGuard`; new Phase 2 modules implement `FieldGuard` as a shared cross-cutting service rather than UI-coupled checks.
- **Dependencies:** `docs/architecture/FIELDGUARD_SPECIFICATION.md`, `contracts/phase2/parameters.json`.
- **Conditions for Reconsideration:** If Phase 1 undergoes a major refactor prior to Stage 14 cutover, `utils/qc_guard.py` could be aliased via a shim module.
