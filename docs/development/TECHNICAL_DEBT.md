# Technical Debt & Known Issues Register (Phase I)

All items below were verified directly against the repository source files during the Phase 0 audit.

---

## 1. Active Code & Data Defects

| ID | Severity | Component(s) | Description & Operational Impact | Recommended Resolution |
|---|---|---|---|---|
| **TD-01** | **High** | `edge_app/app.py`, `pages/1_Field_Data_Collection.py`, `gateway_sync/gateway_bridge.py`, `cloud_analytics/chain_of_custody_report.py` | **CSV Schema Divergence (6 vs. 13 vs. 16 cols):** `edge_app/app.py` writes 6 columns; `data_wide_imputed.csv.gz` has 13; `pages/1` and `chain_of_custody_report.py` use 16. `gateway_bridge.py` checks `actual != expected` against `data_wide_imputed.csv.gz` and rejects non-matching files. | Standardize via `contracts/phase2/parameters.json` in Phase 2 Stage 3; or map headers flexibly in a Phase 1 hotfix. |
| **TD-02** | **High** | `utils/qc_guard.py`, `Dashboard.py`, `data_wide_imputed.csv.gz` | **Oxygen & Phosphate Alias Mismatch:** `Dashboard.py` renames `Oxygen, dissolved` / `Orthophosphate` to `Dissolved Oxygen` / `Phosphate`, while `utils/qc_guard.py` `load_historical_bounds()` searches the unmodified gzipped CSV for `Dissolved Oxygen` / `Phosphate`—silently skipping historical bounds for those 3 parameters. | Resolve aliases from `contracts/phase2/parameters.json` (accepting both old and renamed headers). |
| **TD-03** | **High** | `prepare_water_data.py`, `cloud_analytics/chain_of_custody_report.py` | **Censored Qualifiers Stripped:** `<`, `>`, and `ND` are stripped or coerced to `NaN`, destroying non-detect meaning and detection limits. | Preserve `originalValue`, `qualifier`, and `detectionLimit` in Phase 2 (`models.ts`). |
| **TD-04** | **High** | `utils/qc_guard.py` | **Sanity Limits Block Real Extreme Events:** `SANITY_LIMITS` (e.g., pH `6.0–9.5`, Temp `2.0–32.0`, Conductivity `<= 1500`) disables the Save button completely, blocking capture of genuine spills or acid mine drainage. | Separate physical impossibility (e.g., pH `0–14`) from operational/historical warnings in `FieldGuard`. |
| **TD-05** | **High** | `gateway_sync/gateway_bridge.py`, `pages/4_Gateway_Sync.py` | **Non-Idempotent Sync & Silent Errors:** `try_sync_once()` truncates `offline_buffer.csv` only after all 500-row batches complete, without per-record IDs/receipts; retries after partial failure duplicate records. Auto-sync swallows exceptions silently. | Stage 5 implements UUID `operationId` idempotency and explicit per-op receipts. |
| **TD-06** | **Medium** | `utils/geo_helpers.py` | **`parse_sites_from_dataframe()` Heuristics:** Lacks explicit `'siteid'` priority before substring `'id'` matching and silently keeps only the first row when duplicate site IDs have conflicting coordinates. | Add explicit exact-match priority and surface conflicting coordinates. |
| **TD-07** | **Medium** | `pages/1_Field_Data_Collection.py` | **Zero-Coordinate Bug:** Missing manual lat/lon defaults to `(0.0, 0.0)` (Gulf of Guinea), and `if start_location.get('latitude')` rejects valid `0.0` equator/prime-meridian coordinates. | Use `is not None` checks and keep missing coordinates as `None`/`null`. |
| **TD-08** | **Medium** | `Dashboard.py` | **Hardcoded Dataset & Silent Dummy Fallback:** Fixed relative path `data_wide_imputed.csv.gz` with silent 3-row dummy fallback (`LocA`, `LocB`, `LocC`) if absent. | Replace with Stage 3 explicit project setup and clearly labeled practice/demo mode. |
| **TD-09** | **Medium** | `run_all.py`, `gateway_sync/app.py`, `index.html`, `pages/` | **Broken/Orphaned Phase 1 Artifacts:** `run_all.py` checks for missing `cloud_analytics/app.py` and exits (`code 2`); `gateway_sync/app.py` is 2 bytes; `pages/2_Cloud_Analytics.py` was removed (`.pyc` remains in `__pycache__`); `index.html` references missing `app.py`/`style.css`. | Pending Product Owner approval to fix or deprecate `run_all.py`, remove `gateway_sync/app.py`, and archive `index.html` after committing pending edits. |
| **TD-10** | **Medium** | Repository-wide (Python) | **No Python Automated Tests & External Font CDN:** Zero `pytest` unit/integration tests cover `utils/`, `gateway_sync/`, or `cloud_analytics/`. `app_theme.py` fetches Google Fonts `Inter` externally. | Add `pytest` regression suite; bundle fonts locally (already done in Phase 2 `frontend/`). |
| **TD-11** | **Medium** | `utils/geo_helpers.py` | **Online Public OSRM Dependency:** `solve_tsp()` sends site coordinates to `http://router.project-osrm.org` with no offline road routing cache. | Cache planned routes offline in Stage 4 and label straight-line fallback clearly. |
| **TD-12** | **Low (Scoped)** | `frontend/src/data/backup.ts` | **50 MiB JSON Backup Cap:** Stage 2 in-memory JSON backup/restore cannot scale to the 100k-row / 1M-result target envelope. | Planned for Stage 3 bounded-memory streaming recovery before large imports activate. |
| **TD-13** | **Low** | `archive/legacy/app_theme_old.py` | **Corrupted Null Bytes:** Contains null bytes causing `py_compile` `SyntaxError` (archived in Phase 0; unused by active app). | Safe to delete in future cleanup if Git history is sufficient. |

---

## 2. Out-of-Scope & Naming Conflicts Audited (Resolved in Phase 0)
- `archive/proposals/FieldTech_Pro_2_0_Development_Blueprint.docx` contains a `FieldModel` section (`SWAT+`, `MODFLOW`, `HEC-RAS`, `EPANET`) and `Ground-Truth-Guard` references—annotated in `research/RESEARCH_INDEX.md` and superseded by `OUT_OF_SCOPE.md`.
- `archive/proposals/FieldTech Pro Application Phase 2.docx` and `phase2_proposal_extracted.txt` retain legacy `Ground-Truth-Guard` references—archived unaltered; active code (`pages/5_Tutorial.py`, `utils/qc_guard.py`) aligned to `FieldGuard`.
- `FieldTech_Pro_Comprehensive_Documentation.docx` remains at repo root due to an active Word file lock during Phase 0; it documents both Phase 1 and the earlier `PHASE_2_IMPLEMENTATION_PLAN.md` pre-Phase 0.
