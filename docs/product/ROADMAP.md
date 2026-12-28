# Product & Engineering Roadmap — FieldTech Pro 2.0

This roadmap harmonizes the active 14-stage execution register in [PHASE_2_IMPLEMENTATION_PLAN.md](../../PHASE_2_IMPLEMENTATION_PLAN.md) with the expanded **FieldTech Pro 2.0** ecosystem capabilities (`FieldGuard`, `FieldPlan`, `FieldCapture`, `FieldMap`, `FieldEngine`, `FieldReport`, `FieldConnect`, `FieldAssets`, `FieldSensors`, `FieldSafety`, `FieldBrain`, `FieldVoice`, `FieldVision`, `FieldRescue`, `FieldAcademy`, `FieldLogistics`, and Discipline Packs).

> **Governance Rule:** Only Stages 1 and 2 are completed. Stage 3 awaits Product Owner approval. Stages 3–14 and all new FieldTech Pro 2.0 modules remain **Proposed / Unapproved** until explicitly authorized at their respective stage gates. Engineering modeling, parameter estimation, and `FieldModel` are excluded permanently.

---

## 1. Execution Phases & Current Status

| Phase / Stage | Focus & FieldTech Pro 2.0 Alignment | Status | Gate / Dependencies |
|---|---|---|---|
| **Phase 0** | Project Audit, Directory Reorganization & Development Readiness (`AGENTS.md`, `FieldGuard` naming, scope exclusions, research traceability, ADRs) | **Completed (Current Assignment)** | Baseline verified before handoff |
| **Stage 1** *(Phase 2 Plan)* | Requirements, ADRs 01–07, canonical parameter contract (`parameters.json`), baseline profile, 20 synthetic fixtures | **Completed (2026-10-09)** | 108/108 checks passed |
| **Stage 2** *(Phase 2 Plan)* | Installable React 19 PWA foundation, Dexie v2 local repositories, atomic outbox, SHA-256 backups | **Completed (2026-10-09)** | 16 unit + 22 E2E tests passed |
| **Stage 3** *(Next Eligible)* | First-start base-file import (CSV/CSV.GZ/XLSX), Web Worker parsing, qualifier/provenance preservation, bounded >50 MiB recovery (`FieldRescue` foundation) | **Awaiting Approval** | Depends on Stage 2 |
| **Stage 4** | Offline field operations: `FieldPlan`, `FieldCapture`, offline `FieldMap` (2D + list fallback), historical dashboard, reviewed OCR/voice parity | **Awaiting Approval** | Depends on Stage 3 |
| **Stage 5** | `FieldConnect` core: FastAPI backend, OIDC PKCE auth, PostgreSQL RLS, idempotent UUID sync, chunked attachments, conflict resolution | **Awaiting Approval** | Depends on Stage 4 |
| **Stage 6** | Core `FieldGuard` & `FieldEngine`: HITL review workflow, calibration/drift SOPs, deterministic field calculators, versioned geospatial/regulatory criteria | **Awaiting Approval** | Depends on Stage 5 |
| **Stage 7** | `FieldReport` & Custody: full sample custody events, PKI/tamper-evident signatures, review-linked PDF/CSV/XLSX/GeoJSON exports | **Awaiting Approval** | Depends on Stage 6 |
| **Stage 14** *(Core Release Gate)* | Migration rehearsal from Phase 1 CSVs, physical iOS/Android/desktop field acceptance, cutover & operational handover | **Awaiting Approval** | Core release = Stages 1–7 + 14 |

---

## 2. Optional Extensions & Feasibility-Gated Capabilities

| Stage | Capabilities & Modules | Gate Conditions (Must Pass Before Commitment) |
|---|---|---|
| **Stage 8** *(Extension)* | `FieldSensors` & cloud telemetry: HydroVu / WQData LIVE adapters, Web Bluetooth / bridge sonde capture (YSI EXO / In-Situ) | Single-provider/instrument hardware & protocol verification; iOS BLE strategy decided; manual capture preserved |
| **Stage 9** *(Extension)* | `FieldConnect` regulatory: EPA WQX v3.0 validation & controlled CDX submission | Official org/CDX test sandbox verification & explicit reviewer release gate |
| **Stage 10** *(R&D Gated)* | `FieldAcademy` + `FieldBrain` + `FieldVoice`: deterministic offline SOP retrieval first; benchmarked local RAG/SLMs & offline speech | Retrieval works without AI; device RAM/battery/citation/abstention benchmark passes go/no-go |
| **Stage 11** *(R&D Gated)* | Operational anomaly alerting & validated event-forecasting pipeline (strictly excluding hydrologic/groundwater modeling & parameter estimation) | Must beat persistence baselines without temporal leakage; scope check against `OUT_OF_SCOPE.md` |
| **Stage 12** *(R&D Gated)* | `FieldMap` precision: RTK GNSS receiver integration (fix/correction-age metadata) & optional WebXR AR pilot | Surveyed reference accuracy tests; overlay error separated from GNSS error; 2D fallback kept |
| **Stage 13** *(R&D Gated)* | Optional external audit anchor (permissioned ledger / Hyperledger Fabric) | Real multi-organization consortium governance required; otherwise defer in favor of Stage 7 signed audit |
| **Post-Core Expansion** | `FieldAssets`, `Digital Site Profiles`, `FieldSafety`, `FieldLogistics`, Discipline Packs (Water Quality, Hydrology, Utility Assets, Stormwater, Boreholes first) | Driven by configuration schema (`docs/architecture/MODULE_MAP.md`) after Stage 6–7 core |

---

## 3. Recommended Immediate Next Steps
1. **Product Owner Review:** Approve Stage 3 in `PHASE_2_IMPLEMENTATION_PLAN.md` and resolve the deferred Phase 0 cleanup decisions in [DEVELOPMENT_HANDOFF.md](../development/DEVELOPMENT_HANDOFF.md).
2. **Optional Phase 1 Stabilization (Low-Risk Hotfix):** Fix the Oxygen/Phosphate header mismatch in `utils/qc_guard.py`, widen `SANITY_LIMITS` vs. soft warnings, and add a Python `pytest` suite if Phase 1 will remain in active field trials during Stages 3–5.
3. **Stage 3 Implementation:** Build the Web Worker base-file importer and streaming backup/recovery format in `frontend/`.
