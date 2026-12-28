# Product Vision and Scope — FieldTech Pro & FieldTech Pro 2.0

**Document Status:** Authoritative (Phase 0 Baseline)  
**Product Identity:** `FieldTech Pro` (next-generation initiative: `FieldTech Pro 2.0`)  
**Quality & Integrity Engine:** `FieldGuard` (officially replacing `Ground-Truth-Guard`)  
**Retired Names:** `Tektar`, `Tektar Pro` (no longer part of active direction)

---

## 1. Product Vision
**FieldTech Pro** is an intelligent, offline-first fieldwork and field operations platform built to support professionals across water, civil, and environmental infrastructure lifecycles:

**Prepare → Plan → Collect → Verify → Calculate → Document → Report → Manage**

### Target Sectors
- Water supply and sanitation
- Civil engineering and construction supervision
- Environmental engineering and environmental monitoring
- Hydrology and hydrogeology (field data & testing only)
- Infrastructure inspection and asset management
- Water quality monitoring
- Surveying and geospatial fieldwork
- Water and wastewater utility operations
- Irrigation and agricultural water management
- Stormwater and drainage infrastructure

### Unified Platform Architecture
FieldTech Pro serves individuals, independent consultants, small teams, research institutions, consulting firms, utilities, government agencies, NGOs, and infrastructure managers through **one unified, modular, configuration-driven architecture**. Commercial editions, licensing tiers, and billing mechanisms are deferred until post-MVP maturity and must not fracture the codebase today. Centralize branding strings and reusable brand assets in configuration so future rebranding requires minimal architectural change.

---

## 2. In-Scope Capabilities

### Practical Field Calculations (`FieldEngine` — Proposed)
- Unit conversions (e.g., °F↔°C, mg/L↔µg/L, ft↔m, mS/cm↔µS/cm)
- Direct flow and discharge calculations
- Water level differences and pumping-test drawdown calculations
- Distance, area, and volume calculations; elevation and slope calculations
- Sample dilution and routine water quality calculations
- Descriptive statistics, measurement summaries, instrument accuracy & variability assessments
- Observed data visualization, repeated-observation comparison, and deterministic threshold checks

### Field-Oriented Geospatial Capabilities (`FieldMap` — Partially Implemented / Proposed)
- GPS and external GNSS data collection with accuracy/datum metadata
- Offline maps, site navigation, geotagged observations, infrastructure/asset mapping
- Coordinate reference system (CRS) transformations and spatial data validation
- Point, line, and polygon recording; distance and area measurements; map annotations
- Generic spatial/tabular interoperability (`CSV`, `XLSX`, `JSON`, `GeoJSON`, `GeoPackage`)

### Field-Supportive Artificial Intelligence (`FieldBrain`, `FieldVoice`, `FieldVision` — Experimental / Proposed)
- Local/on-device SLMs, offline speech recognition (STT), OCR, computer vision, document understanding
- Offline RAG, structured measurement extraction, anomaly detection, image/evidence classification
- Intelligent field guidance, AI-assisted report drafting, technical knowledge retrieval, workflow recommendations
- *Guardrail:* Every predictive or AI capability must be audited to verify it does not introduce excluded engineering modeling or parameter estimation.

---

## 3. Mandatory Scope Exclusions
FieldTech Pro is a **practical fieldwork platform**, **never** an engineering modeling, numerical simulation, or inverse parameter-estimation platform. The following are **permanently excluded** from active scope (see [OUT_OF_SCOPE.md](../development/OUT_OF_SCOPE.md)):
- Hydrological, groundwater, hydraulic, hydrodynamic, numerical environmental, watershed, flood inundation, water-distribution network, and solute transport modeling/simulation
- Engineering model development, calibration, sensitivity analysis, optimization, inverse modeling, and aquifer/hydraulic/hydrological parameter estimation (e.g., hydraulic conductivity, transmissivity, storativity)
- Model input/calibration dataset preparation, observed-vs.-simulated comparison, or dedicated export pipelines for **SWAT**, **SWAT+**, **MODFLOW**, **HEC-RAS**, **HEC-HMS**, **EPANET**, **EPA SWMM**, **QGIS**, or similar external modeling/GIS analysis platforms
- The previously proposed `FieldModel` module (excluded)
- Autonomous site safety certification or hazardous-work authorization (`FieldSafety` documents assessments only)
