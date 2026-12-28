# Research & Reference Index

This directory preserves original empirical research reports and product-discovery evidence supporting **FieldTech Pro** and **FieldTech Pro 2.0**. Original `.docx` files are preserved unaltered locally; this index catalogs their scope, provenance, and authoritative status relative to the active product roadmap.

> **Public Repository Note:** Raw `.docx` research manuscripts and historical proposal text extracts (`archive/proposals/phase2_proposal_extracted.txt`) are kept locally and excluded from public Git tracking via `.gitignore`.

## 1. Epistemic Separation Rules
To prevent conflating verified fieldwork evidence with unvalidated design ideas:
- **Original Research Sources (`research/`):** Empirical synthesis of peer-reviewed literature, government audits, utility/regulatory reports (Ghana, West Africa, United States, and other high-income countries). Findings are preserved intact.
- **Synthesized Findings (`research/REQUIREMENTS_TRACEABILITY.md`):** Confirmed operational pain points extracted directly from the research tables and prose.
- **Product Requirements & Architecture (`docs/product/`, `docs/architecture/`, `docs/decisions/`):** Scoped capabilities filtered through current exclusions (no modeling/simulation/parameter estimation/`FieldModel`).
- **Historical Proposals (`archive/proposals/`):** Read-only historical design artifacts. Where historical proposals conflict with current scope or naming, their status is annotated below rather than editing the originals.

---

## 2. Empirical Research Inventory (`research/`)

| Document Title | Location | Source / Type | Date (Known) | Topics Covered | Geographic Coverage | Disciplines | Relevance to FieldTech Pro | Review Status | Associated Requirements |
|---|---|---|---|---|---|---|---|---|---|
| **Practical Field-Work Problems in Water, Sanitation and Hygiene in Ghana and West Africa** | `research/ghana-west-africa/Practical Field-Work Problems in Water, Sanitation and Hygiene in Ghana and West Africa.docx` | Literature & field-assessment synthesis (4,137 words; 11×3 table) | Undated in file metadata; cites 2020–2026 assessments | Rural handpump non-functionality (60.6% functional in Western Region), WSMT maintenance/record gaps (88% no records), CLTS collapse, urban desludging, worker safety, raw-water deterioration, logistics/finance | Ghana, Burkina Faso, Sierra Leone, Liberia, Nigeria, Senegal | Rural & urban WASH, sanitation, water treatment, worker safety | Establishes low-resource baseline: offline asset registers, maintenance records, safety checklists, local-language/voice support | Reviewed (Phase 0); preserved unaltered | `REQ-01`, `REQ-02`, `REQ-03`, `REQ-08` |
| **Practical Fieldwork Problems in Civil and Environmental Water Engineering in Ghana and West Africa** | `research/ghana-west-africa/Practical Fieldwork Problems in Civil and Environmental Water Engineering in Ghana and West Africa.docx` | Deep cross-disciplinary investigation (7,078 words; 31×8 evidence matrix) | Undated in file metadata; cites up to 2026 studies | Stream gauging gaps (172/261 operational), station theft (WASCAL), rainfall data rescue (518→87 stations), White Volta unstable internet/power, pumping tests, lab QA/QC, drainage/bridges, dams, irrigation, coastal, mining pollution, construction | Ghana & West Africa | Hydrology, hydrogeology, water quality, surveying/GIS, drainage/bridges, dams, irrigation, coastal, mining, construction | Core evidence for offline store-and-forward, paper-to-digital rescue (`FieldRescue`), custody tracking, asset inspection, pumping-test field capture (excluding aquifer estimation) | Reviewed (Phase 0); preserved unaltered | `REQ-01`–`REQ-09` |
| **Practical Fieldwork Problems in Water, Sanitation, Civil and Environmental Water Engineering in the United States and Other High-Income Countries** *(filename truncated at `"in the .docx"`)* | `research/united-states-developed/Practical Fieldwork Problems in Water, Sanitation, Civil and Environmental Water Engineering in the .docx` | Comparative literature & agency synthesis (5,840 words; 25×9 evidence matrix, 6×3 pack ranking, 11×6 opportunity matrix) | Undated in file metadata | Sensor drift & biofouling, calibration burden, telemetry outages, rating-curve re-verification, sample chain/holding-time failures, NPDES self-monitoring integrity, mobile GPS error, fragmented GIS/CMMS, staffing/retirement knowledge loss | United States & other high-income countries | Hydrology, water quality/labs, utilities, rural/tribal systems, stormwater/culverts/bridges, safety, irrigation/dams/coastal | Directly ranks `FieldGuard` (#1), custody/holding-time automation (#2), field-to-office handoff (#3), offline history (#4), instrument calibration (#5); validates local RAG (`FieldBrain`) & deterministic `FieldEngine` | Reviewed (Phase 0); preserved unaltered | `REQ-01`–`REQ-10` |

---

## 3. Historical Proposals & Blueprints Cross-Reference (`archive/proposals/`)

| Document Title | Location | Status & Conflict Annotations |
|---|---|---|
| **FieldTech Pro Application Phase 2.docx** | `archive/proposals/FieldTech Pro Application Phase 2.docx` (+ `phase2_proposal_extracted.txt`) | **Historical Proposal (Superseded in part).** Uses retired name `Ground-Truth-Guard` and states unverified assumptions (e.g., 30–70 tok/s mobile SLM speed, universal Web Bluetooth/Background Sync, 99.83% ML claims, turnkey Fabric Data Block Matrix). Assessed and gated in `PHASE_2_IMPLEMENTATION_PLAN.md` §2.3. |
| **FieldTech_Pro_2_0_Development_Blueprint.docx** | `archive/proposals/FieldTech_Pro_2_0_Development_Blueprint.docx` | **Historical Blueprint (Conflict Annotated).** Introduces `FieldGuard` and 17-module vision, **but includes an out-of-scope `FieldModel` section proposing `SWAT+`, `MODFLOW`, `HEC-RAS`, and `EPANET` export templates (P98–P99)**. Those modeling/export proposals are explicitly excluded by `AGENTS.md` and `docs/development/OUT_OF_SCOPE.md`. |
| **app_overview.docx** | `archive/proposals/app_overview.docx` | **Historical Phase 1 Summary.** Overstates Phase 1 offline capability and CoC cryptographic signing; superseded by `docs/product/FEATURE_INVENTORY.md`. |

---

## 4. Confirmed Research Gaps (Not Fabricated)
The preserved research documents explicitly note remaining evidence gaps requiring future practitioner validation:
1. Direct primary-user interviews and time-motion studies with Ghanaian/West African utilities, district WASH staff, consultants, and U.S. field technicians to validate prioritized form schemas and offline duration assumptions.
2. Empirical device-level benchmarks (battery, RAM, GPS error under canopy, audio quality in noisy pump houses) for proposed offline AI and voice workflows.
3. Authoritative local regulatory rule tables and laboratory LIMS exchange specifications per target jurisdiction.
