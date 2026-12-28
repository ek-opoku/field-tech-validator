# Stage 1 foundation and operating decisions

Date: 2026-10-09. Stage implementation authorized by the user's “approved, proceed.”

This package defines the build contract for Phase 2. It does not claim that the PWA, imports, synchronization, or device benchmarks have been implemented. Stage 2 remains subject to a separate user approval.

## Deliverables

- [Architecture decisions](ARCHITECTURE.md): technology selections, storage boundaries, deployment, access, migration, and synchronization contracts.
- [Data and import contract](DATA_CONTRACT.md): entities, parameters, source mappings, timestamps, qualifiers, duplicate/conflict policies, and onboarding flow.
- [Verification and feature parity](VERIFICATION.md): preserved workflows, known defects, targets, and acceptance scenarios.
- [Baseline profile](baseline-profile.json): reproducible inventory and hashes of the supplied CSV files.
- [Synthetic fixture catalog](../../tests/fixtures/phase2/README.md): input examples and expected outcomes for subsequent importer tests.

## Operating decisions and assumption register

The user confirmed phone/tablet/laptop support (primarily phones/tablets), online project initialization and cloud configuration, multiple users, and CSV/CSV.GZ/XLSX imports. Device names below are proposed test targets, not claims about hardware the user owns. Unspecified operational volumes and offline duration use explicit engineering defaults that can be revised through the stage approval process.

| Item | Working decision | Confirmation status |
|---|---|---|
| Core platforms | iPhone/iPad Safari and installed web app, Android Chrome on phones/tablets, Windows Chrome/Edge/Firefox, macOS Safari/Chrome. Test current and previous major browser releases at release time where installable. | User requires broad smart-device support; these are the release matrix. |
| Reference mobile devices | Proposed physical test set: iPhone 13, iPad 9th generation, Pixel 6a, Samsung Galaxy Tab Active5; record actual OS/browser/build. These are benchmark targets, not purchase recommendations or tested devices. | Physical-device access is a Stage 14 prerequisite. Emulation alone cannot establish field reliability. |
| Desktop test profile | Windows 11, 8 GB RAM minimum, Chrome/Edge stable at test time; record CPU/browser versions. | Proposed engineering baseline. |
| Optional capabilities | Bluetooth, AR, local AI, background sync, and voice require separate capability checks. Core capture/import/history must work across the core matrix. | No unverified hardware or closed-app sync parity claims. |
| Offline duration | Seven days of prepared field work; online initialization, login, cloud connection, and initial project publication are required first. | Seven days is a provisional engineering target; user specified the online initialization requirement. |
| Users and sharing | Cloud-backed shared projects with technician, reviewer, and administrator roles; no production local-only project mode. | Multi-user confirmed; role breakdown is the engineering default. |
| Initial base files | CSV, CSV.GZ, and XLSX; wide or canonical long results plus companion locations. | User confirmed all three formats. |
| Default timezone | Suggest America/Denver for this project; require visible confirmation during setup. Never infer historical time-of-day from a date-only value. | Editable per project. |
| Dataset envelope | 100,000 source rows / 1,000,000 normalized result records / 1,000 sites per project, subject to actual storage availability. | Engineering acceptance target, not measured capacity. |
| File limits | 50 MiB input and 100 MiB decompressed text; count-based limits also apply. A smaller quota can reject an import before activation. | Engineering limit; revisit from measured memory use. |
| Attachments | Design test load: 100 images at 2 MiB each per trip; individual file limit 10 MiB; trip preparation shows remaining capacity. | Engineering target pending later field-volume evidence. |
| Production deployment | Same-origin HTTPS static UI plus Python API, managed PostgreSQL, private object storage; separate development/test/production environments. | Provider/domain selected before Stage 5 deployment. |

## Baseline facts

Profile produced with `python tools/phase2/profile_baseline.py`. It reads existing files without modification and writes the aggregate JSON profile. No measurement truth or regulatory validity is inferred from these counts.

| File | Rows | Sites | Date span | Bytes |
|---|---:|---:|---|---:|
| data_wide.csv | 64 | 17 | 2017-10-10 through 2018-08-08 | 4,649 |
| processed_water_data.csv | 702 | 160 | 2002-07-18 through 2018-11-06 | 67,951 |
| data_wide_sites.csv | 160 | 160 | Locations only | 7,132 |
| data_wide_imputed.csv | 58,400 | 160 | 2017-10-01 through 2018-09-30 | 6,460,656 |
| data_wide_imputed.csv.gz | 58,400 | 160 | Same content as uncompressed file | 734,211 |

The two imputed-file representations have identical decompressed SHA-256 digests. Import identity must therefore recognize compressed and uncompressed representations of the same content. The 58,400 rows contain nine parameter columns, yielding 525,600 populated results if normalized to one parameter per result. This is why the design target counts normalized results as well as source rows.

The raw file contains values only for temperature, turbidity, and pH; its five other parameter columns are entirely empty. The processed file contains 702 pH values but only 54 nitrite values and 155 nitrate values. It cannot have been produced solely from the current 64-row raw file by the supplied filtering script. Its full source lineage is unknown. The imputed file has no missing cells and no per-cell imputation mask. Neither completeness nor a filename establishes whether an individual value was measured.

No exact duplicate rows, repeated site/date keys, out-of-range coordinates, blank site IDs, malformed row widths, or invalid ISO date prefixes were found in this profile. That is a limited structural result: timestamps, units, scientific validity, and true source provenance still require the import validation contract. Source file hashes are retained in the profile for later reconciliation.

## Stage boundaries

Stage 1 selects React/TypeScript/Vite, Dexie/IndexedDB, Workbox, FastAPI, and PostgreSQL and establishes the contracts for them. It creates documentation, source profiling, and synthetic acceptance inputs. It does not install these frameworks or alter the current Streamlit application's behavior.

Stage 2 creates the shell, local repositories, upgrade handling, backup/restore, and offline persistence tests. Stage 3 builds first-start parsing, mapping, preview, validation, import activation, and data management against an explicit project-provisioning interface. Stage 4 connects the dashboard and field workflow to those repositories. Stage 5 supplies real identity/cloud provisioning and confirms the online initialization end to end. Before Stage 5, only clearly labeled development fixtures may simulate successful provisioning; production setup must remain unavailable. Avoid letting an early shell screen masquerade as a completed cloud-connected project.

## Outstanding external inputs

| Input | Needed for | Owner | Effect |
|---|---|---|---|
| Physical reference devices or agreed equivalent test devices | Field benchmarks | Release owner | Required for release verification; not a blocker for Stage 2 scaffolding. |
| Actual offline duration and attachment volumes beyond defaults | Performance envelope | Field owner | Defaults are seven days and the documented attachment load; adjust if field evidence differs. |
| Historical source documentation and imputation mask, if available | Labeling and analytic eligibility | Data owner | Imports may use explicit unknown provenance; no reconstruction of lost qualifiers or measured status. |
| Hosting/identity provider/domain and operations owner | Stage 5 deployment | Project administrator | No hosting account or production service is created in Stage 1. |
| Approved SOPs and applicable rule sources | Stage 6 activation | Domain reviewer | No named regulatory profile is assumed authoritative. |
| Provider accounts and physical instruments | Stage 8 | Integration owner | Simulator-only evidence is insufficient for production. |

## Verification record

The separate Stage 1 verification report records fixture consistency, baseline hash preservation, links, and requirement coverage. These checks validate the foundation artifacts, not the future application's acceptance criteria. User-confirmed scope and engineering defaults are distinguished above; measured browser/device performance is a later-stage deliverable.
