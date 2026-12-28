# ADR-002: Unified Modular Platform and Mandatory Modeling Exclusions

- **Date:** 2026-12-09
- **Status:** Accepted
- **Context:** Earlier ideation (`archive/proposals/FieldTech_Pro_2_0_Development_Blueprint.docx`) included a `FieldModel` module proposing `SWAT+`, `MODFLOW`, `HEC-RAS`, and `EPANET` export templates, and discussions raised potential multi-sector editions.
- **Problem Being Addressed:** Scope creep into numerical modeling, parameter estimation, and premature commercial code-splitting would dilute engineering focus, complicate QA/verification, and create duplicated codebases.
- **Considered Alternatives:**
  1. Build modeling/simulation preparation (`FieldModel`) and separate commercial repositories/editions per sector.
  2. Maintain a single unified modular application strictly scoped to practical fieldwork, field calculations, geospatial capture, and evidence-based workflows, with configuration-driven Discipline Packs.
- **Selected Approach:** Option 2 — unified modular platform (`FieldTech Pro` / `FieldTech Pro 2.0`), configuration-driven Discipline Packs, deferred commercial edition/billing logic, centralized branding metadata, and strict exclusion of engineering modeling, simulation, parameter estimation, `FieldModel`, and model-specific exports (`SWAT`/`SWAT+`, `MODFLOW`, `HEC-RAS`, `HEC-HMS`, `EPANET`, `EPA SWMM`, `QGIS`).
- **Rationale:** Empirical research (`research/`) demonstrates that practitioners' highest-pain problems are offline reliability, QA/QC, custody, calibration tracking, and asset/data handoff—not rebuilding desktop hydraulic/groundwater simulators.
- **Trade-offs:** Teams wanting SWAT/MODFLOW/HEC-RAS/QGIS workflows must export generic `CSV`, `XLSX`, `JSON`, `GeoJSON`, or `GeoPackage` files and prepare model inputs externally.
- **Consequences:** All future PRs and AI agents are bound by `AGENTS.md` and `docs/development/OUT_OF_SCOPE.md`.
- **Dependencies:** `AGENTS.md`, `docs/product/PRODUCT_VISION_AND_SCOPE.md`, `docs/development/OUT_OF_SCOPE.md`.
- **Conditions for Reconsideration:** Only via explicit Product Owner amendment to `PRODUCT_VISION_AND_SCOPE.md` and `OUT_OF_SCOPE.md`.
