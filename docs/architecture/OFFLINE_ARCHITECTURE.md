# Offline-First Infrastructure Readiness Assessment (Phase F)

This assessment evaluates FieldTech Pro's current readiness across all 20 offline-first infrastructure dimensions, separating **Phase 1 (Streamlit)**, **Phase 2 Stage 2 (Built PWA Foundation)**, and **Planned Stages 3–14**.

---

## Readiness Matrix

| Capability Area | Phase 1 (Streamlit) Status | Phase 2 Stage 2 (PWA) Status | Target Stage & Required Engineering Work |
|---|---|---|---|
| **1. Local Database Storage** | **Limited** (CSV drops in `edge_app/inbox/` on server host) | **Implemented** (Dexie 4.4 / IndexedDB v2 with 10 Zod-validated stores) | Stage 3–4: Connect full field/history UI and add streaming >50 MiB store recovery |
| **2. Offline Project Management** | **Not Implemented** (hardcoded baseline + session state) | **Partially Implemented** (practice projects & local project metadata) | Stage 3 & 5: Online project provisioning + cached multi-project switcher |
| **3. Offline Data Collection & Forms** | **Partially Implemented** (requires active Python server) | **Partially Implemented** (sample synthetic observation save only) | Stage 4: Full offline field forms, parameters, GPS, and site sequencing |
| **4. Offline Validation (`FieldGuard`)** | **Implemented on Server** (`utils/qc_guard.py`) | **Schema Validation Only** (Zod models) | Stage 4 & 6: Client-side deterministic `FieldGuard` rules & cached baselines |
| **5. Offline Calculations (`FieldEngine`)** | **Not Implemented** | **Unit Contract Defined** (`contracts/phase2/parameters.json`) | Stage 6: Deterministic unit-checked field calculators in TypeScript |
| **6. Offline Technical References** | **Session-Scoped** (uploaded SOP text in `st.session_state`) | **Not Implemented** | Stage 4 & 10: Persist SOPs/manuals in IndexedDB with full-text search |
| **7. Offline Maps** | **Not Implemented** (Mapbox + Google Maps links + OSRM require internet) | **Not Implemented** | Stage 4: Pre-cached vector tiles/PMTiles + coordinate/list fallback when absent |
| **8. Offline AI Inference** | **Optional Experimental** (Vosk STT if external model dir present) | **Not Implemented** | Stage 10: Feasibility benchmark & manifest-verified local weights (retrieval first) |
| **9. Local File & Evidence Management** | **Limited** (in-memory photo/audio only; not saved to disk) | **Implemented (Base)** (`attachments` store <= 10 MiB with SHA-256) | Stage 4–5: Resumable chunked attachment uploads & storage budget meter |
| **10. Local Backups** | **Manual CSV** (`Download Buffer to USB Backup`) | **Implemented (<=50 MiB)** (`backup.ts` SHA-256 package + atomic restore) | Stage 3: Bounded-memory streaming backup format for 100k+ row datasets |
| **11. Automatic Saving & Crash Recovery** | **Weak** (unsaved form inputs lost if Streamlit session resets) | **Implemented (Notes/Saves)** (optimistic drafts + atomic saves + raw recovery) | Stage 4: Per-keystroke field form draft persistence + mid-trip resume |
| **12. Deferred Synchronization** | **Implemented (Fragile)** (`gateway_bridge.py` + `offline_buffer.csv`) | **Outbox Foundation Only** (`operations` store with SHA-256 digests) | Stage 5: Foreground, reconnect, & capability-gated Background Sync replay |
| **13. Sync Conflict Resolution** | **Not Implemented** (no IDs or conflict detection) | **Status Model Ready** (`pending\|acknowledged\|rejected\|conflict`) | Stage 5–6: Explicit conflict UI & `supersedesId` revision history |
| **14. Selective Sync & Bandwidth Efficiency** | **Not Implemented** (500-row full JSON batches) | **Not Implemented** | Stage 5: Cursor-based delta sync (`GET /changes?cursor=...`), site/date trip packages |
| **15. Low-Resource Device Support** | **Moderate** (heavy server HTML/Plotly overhead) | **Good Baseline** (lightweight Vite bundle tested at 390px viewport) | Stage 3 & 14: Web Worker parsing, <200 MiB heap cap, physical low-RAM device testing |
| **16. Local Device-to-Device Transfers** | **Partial** (CSV download/USB manual transfer) | **Implemented (<=50 MiB)** (portable JSON backup export/import) | Stage 3 & 5: Reconcile imported offline emergency packages against server receipts |
| **17. Secure Storage of Sensitive Records** | **Unencrypted** (plain CSVs + optional `.sig` HMAC) | **OS-Reliant** (IndexedDB is unencrypted at app level; checksums != encryption) | Stage 5: 7-day offline lease, HttpOnly server cookies, managed device encryption SOP |

---

## Reusable vs. Replaced Components
- **Retain & Evolve:** `contracts/phase2/parameters.json`, `frontend/src/data/` repositories, `frontend/src/sw.ts` Workbox shell, and `cloud_analytics/chain_of_custody_report.py` report rendering logic (moved server-side).
- **Replace in Phase 2:** Replace `st.session_state` form persistence, `edge_app/inbox/*.csv` server-host buffering, `st_autorefresh` 10-second polling, and non-idempotent `gateway_bridge.py` batch clears with Dexie transactions and Stage 5 UUID-receipted sync.
