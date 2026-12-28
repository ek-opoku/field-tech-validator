# Development Handoff & Rollback Guide

## 1. Current State & Next Eligible Work
- **Completed:**
  - Phase 1 Streamlit operational suite (`Dashboard.py`, `pages/`, `utils/`, `edge_app/`, `gateway_sync/`, `cloud_analytics/`).
  - Phase 2 Stage 1 (contracts, 20 fixtures, 108/108 foundation checks) and Stage 2 (`frontend/` React 19 PWA + Dexie v2 + Workbox + SHA-256 backups).
  - Phase 0 (current branch `chore/phase0-foundation-readiness`): repository audit, directory reorganization, research indexing & traceability, `FieldGuard` naming alignment, scope exclusions, ADRs, `.env.example`, and `AGENTS.md`.
- **Next Eligible Implementation Work (Requires Product Owner Approval):**
  - **Standalone 2.0 Repository (`D:\Projects\fieldtech-pro`):** Ongoing **FieldTech Pro 2.0** development (starting with Stage 3 first-start base-file import) moves to the new standalone repository `D:\Projects\fieldtech-pro`, seeded from this repository's Phase 0 + Stages 1–2 foundation. `d:\Projects\field-tech-validator` remains the preserved Phase 1 Streamlit + Phase 0 origin repository.
  - **Phase 2 Stage 3:** First-start base-file importer (`CSV`/`CSV.GZ`/`XLSX`), Web Worker parsing, qualifier/provenance preservation, and bounded >50 MiB recovery format (`PHASE_2_IMPLEMENTATION_PLAN.md`).
  - **Optional Phase 1 Stabilization:** Resolve `TD-01` through `TD-10` in `TECHNICAL_DEBT.md` if Streamlit remains in live field use during Stages 3–5.

---

## 2. Pending Product Owner Decisions (Approval Needed)

| Decision ID | Question / Item | Options / Recommendation |
|---|---|---|
| **PO-01** | Approve **Stage 3** of `PHASE_2_IMPLEMENTATION_PLAN.md`? | Approve Stage 3 to start building the first-start base-file importer & streaming recovery in `frontend/`. |
| **PO-02** | Disposition of broken/legacy Phase 1 files (`run_all.py`, `gateway_sync/app.py`, `index.html`, `pages/__pycache__/2_Cloud_Analytics.*.pyc`)? | Recommend archiving `index.html` and removing empty `gateway_sync/app.py` / stale `.pyc` after committing pending edits, and either fixing `run_all.py` or archiving it. |
| **PO-03** | Apply a small Phase 1 hotfix for `TD-02` (Oxygen/Phosphate bounds mismatch) & `TD-04` (`SANITY_LIMITS` blocking severe spills)? | Recommended if field teams still run Phase 1 Streamlit before Stage 4 launches. |
| **PO-04** | Commit pending uncommitted edits on `main` vs. merging `chore/phase0-foundation-readiness`? | Review `git diff` on `chore/phase0-foundation-readiness`, commit Phase 1 branding edits + Phase 0 reorganization cleanly, then merge or PR into `main`. |
| **PO-05** | Move `FieldTech_Pro_Comprehensive_Documentation.docx` into `docs/product/` once closed in Microsoft Word? | Optional; currently left at root because Word held a lock (`~$eldTech_Pro_Comprehensive_Documentation.docx`). |

---

## 3. Rollback & Recovery Procedures

All Phase 0 changes live on branch `chore/phase0-foundation-readiness`; `main` remains untouched at commit `f770af0`.

### Option A: Revert Reorganization While Keeping Branch
1. Restore Git-tracked moved files:
   ```powershell
   git checkout HEAD -- Handoff_Document.md capture_screenshots.py capture_screenshots_p2.py
   git rm -f archive/legacy/Handoff_Document.md scripts/capture_screenshots.py scripts/capture_screenshots_p2.py
   ```
2. Move untracked research/archive files back to root if desired (exact paths documented in `docs/reorganization/ARCHIVE_MANIFEST.md` and `REORGANIZATION_REPORT.md`).

### Option B: Return Completely to Original `main` State
*(Caution: only after backing up or committing any wanted uncommitted edits!)*
```powershell
# Inspect all changes first
git status
git diff > phase0_backup.patch
# Switch back to main (preserves shared working tree; inspect carefully before any reset)
git checkout main
```
Never run `git reset --hard` or `git clean -fd` without first backing up untracked files (`research/`, `archive/`, `frontend/`, `docs/`, `contracts/`, `tests/`, `tools/`).
