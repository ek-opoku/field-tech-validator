# FieldGuard Specification — Data Quality, Verification & Integrity Engine

**Official Engine Name:** `FieldGuard` (replaces `Ground-Truth-Guard`)  
**Status:** Phase 1 legacy checks **Implemented** (`utils/qc_guard.py`, `pages/1_Field_Data_Collection.py`); unified cross-cutting `FieldGuard` engine **Proposed** (Stages 4–7).

---

## 1. Non-Negotiable FieldGuard Principles
1. **Never fabricate observations:** Missing, blank, or unmeasured parameters stay `null`/missing; imputed historical baselines are labeled `imputed` and never represented as measured ground truth.
2. **Never silently alter original measurements:** Preserve `originalValue`, raw strings (`<0.02`, `ND`, `>50`), units, and detection limits separately from normalized numeric values.
3. **Preserve original evidence:** Retain raw site photos, audio clips, source CSV/XLSX files, and instrument payloads alongside extracted values.
4. **Maintain correction histories:** Field updates use immutable revisions (`supersedesId`) with actor, timestamp, and reason—never silent in-place overwrites.
5. **Record measurement provenance & source kind:** Distinguish `measured`, `imputed`, and `unknown` provenance, and `historical_import`, `field_manual`, `instrument`, `provider_telemetry`, and `calibration` sources.
6. **Separate deterministic vs. AI-generated outputs:** OCR, voice transcription, and RAG answers are *suggestions* requiring human confirmation before committing to observations.
7. **Document uncertainty and exceptions:** Capture GPS accuracy/source, calibration expiry, override reasons, and skipped-site notes.
8. **Require appropriate human verification:** Supervisor/Reviewer roles approve or reject submitted data; technicians cannot approve their own disputed records when separation of duties is configured.
9. **Use deterministic validation for critical checks:** Sanity bounds, unit compatibility, holding times, and regulatory criteria run deterministically—never via probabilistic LLM outputs.
10. **Maintain traceable transformations:** Every unit conversion or `FieldEngine` calculation records its formula version and raw inputs.
11. **Honest cryptographic claims:** SHA-256 hashes, HMAC sidecars, and ledger anchors prove record integrity *after* capture/commit—they do **not** prove physical sensor truth, accurate clocks, or automatic legal admissibility.

---

## 2. Audit of Existing Phase 1 Implementation & Safe Rename Plan

### Existing Code Inventory
- **`utils/qc_guard.py` (180 lines):** Implements `SANITY_LIMITS` (10 parameters), `load_historical_bounds()`, `evaluate_historical_bounds()`, and `check_compliance()` (4 presets: USGS/EPA Groundwater, Drinking Water EPA, Agricultural FAO, Industrial).
- **`pages/1_Field_Data_Collection.py`:** Integrates all 5 guard levels: (1) hard-stop sanity disabling Save, (2) historical Safe/Warning/Danger badges, (3) compliance Pass/Flag badges, (4) `navigator.vibrate` haptics, (5) Pre-submission Gatekeeper writing pipe-delimited `EdgeQCFlags`.
- **`cloud_analytics/chain_of_custody_report.py`:** Re-applies pH (6.0–9.5), Temp (<0°C), and >250% LTA spike checks in `red_flags()`.

### Phase 0 Safe Rename Applied
- Renamed user-facing references in `pages/5_Tutorial.py` from `Ground-Truth-Guard` to `FieldGuard`.
- Added module docstring in `utils/qc_guard.py` establishing it as the Phase 1 legacy module for `FieldGuard` while keeping `utils/qc_guard.py`, `SANITY_LIMITS`, `COMPLIANCE_STANDARDS`, `check_sanity_limits`, `load_historical_bounds`, `evaluate_historical_bounds`, `check_compliance`, and `EdgeQCFlags` unchanged so zero existing imports, CSVs, or tests break.
- Historical files in `archive/` retain original wording unaltered.

### Known Legacy Gaps to Resolve in FieldTech Pro 2.0 (Stages 4–7)
1. **Alias mismatch:** `load_historical_bounds()` searches for `Dissolved Oxygen` / `Phosphate` in `data_wide_imputed.csv.gz` which still uses `Oxygen, dissolved` / `Orthophosphate`. Stage 3/4 will standardize via `contracts/phase2/parameters.json`.
2. **Hard-stop vs. extreme event conflation:** `SANITY_LIMITS` (e.g., pH 6.0–9.5, Temp 2–32 °C) blocks saving legitimate contamination events. FieldGuard 2.0 will separate **Physical Impossibility** (e.g., pH < 0 or > 14, negative turbidity), **Instrument Range Error**, **Historical Anomaly Warning**, and **Versioned Regulatory Criteria** (`Pass` / `Flag` / `Not evaluated`).
3. **Missing verification domains:** Add calibration drift tracking (pre-clean, post-clean, standard check), sample holding-time countdowns, duplicate-record detection, GPS accuracy validation, and pre-departure trip readiness gates.
