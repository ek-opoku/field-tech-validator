# Contributing to FieldTech Pro

Thank you for contributing to **FieldTech Pro** (and **FieldTech Pro 2.0**). All contributors and AI coding agents must follow the project's scope boundaries, quality standards, and verification workflow.

## 1. Scope & Identity Rules
- **Product Identity:** Keep active code, UI labels, and documentation aligned with **FieldTech Pro**, **FieldTech Pro 2.0**, and **FieldGuard** (do not reintroduce `Ground-Truth-Guard`, `Tektar`, or `Tektar Pro`).
- **Scope Boundary:** Do **not** submit code, schemas, or export adapters for hydrological/groundwater/hydraulic/solute-transport modeling, parameter estimation, `FieldModel`, or model-specific workflows (`SWAT`/`SWAT+`, `MODFLOW`, `HEC-RAS`, `HEC-HMS`, `EPANET`, `EPA SWMM`, `QGIS`). Check [docs/development/OUT_OF_SCOPE.md](docs/development/OUT_OF_SCOPE.md) before proposing new modules.
- **No Unapproved Edition Splits:** Do not introduce separate commercial codebases, licensing walls, or billing systems.

## 2. Branching & Change Discipline
- Never commit directly to `main` for structural or multi-file changes; create a focused feature/chore branch (e.g., `feat/...`, `fix/...`, `chore/...`).
- Follow the stage approval process in [PHASE_2_IMPLEMENTATION_PLAN.md](PHASE_2_IMPLEMENTATION_PLAN.md) for Phase 2 feature stages.
- Record significant architectural decisions as an ADR in [docs/decisions/](docs/decisions/).
- Update [CHANGELOG.md](CHANGELOG.md) for user-facing or structural changes.

## 3. Environment & Security Hygiene
- Copy `.env.example` to `.env` for local configuration. **Never** commit `.env`, API keys, HMAC secrets, SMTP credentials, private field datasets, or large AI model binaries.
- Never hardcode machine-specific absolute paths (e.g., `D:\Projects\...` or `C:\Users\...`) in code, scripts, or documentation.

## 4. Verification Before Opening a PR
Run the checks relevant to the files you touched and report exact results (never claim unexecuted tests passed):

```powershell
# Phase 2 Stage 1 contract & fixture integrity
python tools/phase2/verify_foundation.py

# Phase 2 Frontend unit tests, type-check & production build
npm --prefix frontend test
.\frontend\node_modules\.bin\tsc.cmd --noEmit -p frontend\tsconfig.json
npm --prefix frontend run build

# Python syntax verification on modified Python files
python -m py_compile Dashboard.py utils/qc_guard.py utils/geo_helpers.py
```

## 5. Documentation Honesty
Clearly mark whether any documented capability is **Implemented**, **Partially Implemented**, **Proposed**, **Experimental**, **Deprecated**, or **Out-of-Scope**. Do not describe proposed FieldTech Pro 2.0 capabilities as operational features until implemented and verified.
