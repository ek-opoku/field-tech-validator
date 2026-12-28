# Out-of-Scope Functionality Register

**Effective Date:** 2026-12-09 (Phase 0 Governance)  
**Authority:** Overrides any conflicting ideas in `archive/proposals/` (including `FieldTech_Pro_2_0_Development_Blueprint.docx` §11 `FieldModel`).

FieldTech Pro is a **practical fieldwork and field-operations platform** (`Prepare → Plan → Collect → Verify → Calculate → Document → Report → Manage`). It is **NOT** an engineering modeling, numerical simulation, inverse parameter estimation, or GIS-modeling preprocessor tool.

---

## 1. Explicitly Excluded Capabilities

### 1.1 Numerical Modeling & Simulation
- Hydrological modeling and watershed simulation
- Groundwater modeling and solute transport modeling
- Hydraulic and hydrodynamic modeling
- Numerical environmental modeling
- Water distribution network simulation
- Flood inundation simulation
- Engineering scenario simulation and engineering model execution/result interpretation

### 1.2 Calibration, Inverse Modeling & Parameter Estimation
- Model calibration, sensitivity analysis for engineering models, and model optimization
- Inverse modeling and parameter estimation
- Hydraulic, aquifer, or hydrological parameter estimation (e.g., estimating hydraulic conductivity $K$, transmissivity $T$, or storativity $S$ from pumping-test data—FieldTech Pro may collect pumping rates and water levels and compute drawdown, but **must not** fit aquifer properties)

### 1.3 Model-Specific Data Prep & External Modeling/GIS Exports
Do **not** build dedicated input-file generators, calibration dataset prep utilities, observed-vs.-simulated comparators, or integration pipelines for:
- **SWAT** / **SWAT+**
- **MODFLOW**
- **HEC-RAS** / **HEC-HMS**
- **EPANET**
- **EPA SWMM**
- **QGIS** (or other external modeling / desktop GIS analysis platforms)
- **The previously proposed `FieldModel` module** (permanently excluded; do not reintroduce under another name).

*(Note: Generic open interoperability via `CSV`, `XLSX`, `JSON`, `GeoJSON`, and `GeoPackage` **is** in scope for `FieldMap` and `FieldConnect`.)*

### 1.4 Non-Field Safety & Premature Commercial Controls
- **Autonomous Safety Certification:** `FieldSafety` supports checklists, JSAs, PPE logs, and hazard records—it must **never** certify that a site is safe or authorize hazardous entry.
- **Simulation Digital Twins:** Digital site/asset profiles are evidence-based records, not physics-simulation twins.
- **Commercial Splits / Billing:** No separate commercial editions, duplicated sector codebases, subscription walls, or billing engines in current development phases.
- **Unapproved Rebranding:** `Tektar` / `Tektar Pro` are retired; keep product identity as `FieldTech Pro` / `FieldTech Pro 2.0` and `FieldGuard`.

---

## 2. Out-of-Scope Audit of Current Codebase
- **Confirmed Clean:** No Python or TypeScript source file in the current repository implements `SWAT`, `MODFLOW`, `HEC-RAS`, `EPANET`, `SWMM`, `QGIS`, `FieldModel`, or aquifer parameter estimation.
- **Only Occurrence Found:** `archive/proposals/FieldTech_Pro_2_0_Development_Blueprint.docx` (paragraphs P98–P99) proposed `FieldModel` templates for `SWAT+`, `MODFLOW`, `HEC-RAS`, and `EPANET`. That file is archived read-only and annotated in `research/RESEARCH_INDEX.md` so no future agent acts on it.
