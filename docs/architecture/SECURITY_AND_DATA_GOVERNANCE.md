# Security & Data Governance Assessment (Phase K)

This document records FieldTech Pro's **actual current security posture** alongside **planned Stage 5–7 requirements**. Unimplemented controls are never presented as operational.

---

## 1. Current Security Posture vs. Target Controls

| Security / Governance Domain | Current State (Implemented) | Known Gaps / Risks | Planned Target State (Stages 5–7) |
|---|---|---|---|
| **Credential Handling** | Phase 1 reads `EDGE_HMAC_SECRET`, `SMTP_PASS`, `SLACK_WEBHOOK_URL` from env vars; `CLOUD_INGEST_URL` is entered in UI. `.env.example` created in Phase 0. | Phase 1 `pages/1` allows arbitrary user-entered Ingest URLs without allowlists or auth headers. | Server-managed secrets only; zero provider tokens or database passwords in browser bundles or backups. |
| **Authentication & Authorization** | **None** in Phase 1 (open local Streamlit session; Technician Name is free text) or Stage 2 (`practice` mode only). | No user login, role enforcement, or project isolation in Phase 1. | OIDC Authorization Code + PKCE; HttpOnly `SameSite` cookies; RBAC (`Technician`, `Reviewer`, `Administrator`) + PostgreSQL Row-Level Security; 7-day offline lease. |
| **Local Data Storage & Encryption** | Phase 1 stores plain CSVs in `edge_app/inbox/` and `gateway_sync/offline_buffer.csv`. Phase 2 stores JSON/base64 in browser IndexedDB. | Browser IndexedDB and Phase 1 CSVs are **not encrypted at the application layer**. | Rely on OS/MDM full-disk encryption & device passcode lock; warn admins on lost-device procedures; revoke sessions on reconnect. |
| **File Attachment Security** | Phase 1 parses uploaded SOPs/CSVs/photos in memory. Phase 2 enforces `byteLength <= 10 MiB` and SHA-256 in Zod `attachmentSchema`. | No malware scanning or server-side MIME/magic-byte verification yet. | Private S3-compatible storage, presigned/authenticated access, chunked SHA-256 verification, server-side content validation. |
| **Backups & Recovery** | Phase 1: manual USB CSV download. Phase 2: SHA-256 verified JSON export/import (`backup.ts`, 50 MiB limit) + raw recovery export. | Phase 2 backups verify integrity via SHA-256 but are **unencrypted** and do not authenticate author identity. | Stage 3 streaming recovery (>50 MiB); Stage 5 encrypted daily server backups (30-day retention, <=24h RPO, <=4h RTO target). |
| **Audit Trails, Provenance & Revisions** | Phase 1 logs `FieldTechnician` and `EdgeQCFlags` on CSV rows and batch SHA-256 on CoC PDFs. Phase 2 commits `auditEvents` + `operations` atomically with `observation`. | Phase 1 allows overwriting/deleting files on disk; CoC PDFs lack PKI signatures. | Immutable observation revisions (`supersedesId`), full custody transfer events, PKI/HSM-backed signing & verification tool. |
| **AI-Generated Content Handling** | Phase 1 OCR/Vosk populates editable UI fields before Save. | No explicit flag distinguishing OCR/voice-filled fields from manual entry yet. | Tag AI-extracted/assisted content distinctly from direct instrument or manual observations; require human confirmation. |
| **Third-Party Data Transmission** | `utils/geo_helpers.py` sends site coordinates to public `router.project-osrm.org`; `app_theme.py` fetches Google Fonts; CoC sends optional Slack/SMTP. | Public OSRM exposes project coordinates externally; Google Fonts fails offline. | Replace external fonts with local assets (done in Phase 2); replace public OSRM with self-hosted/offline routing or explicit opt-in. |
| **Organizational Isolation & Retention** | Single-project local directories in Phase 1; `projectId`-scoped IndexedDB stores in Phase 2 (`repository.ts` blocks cross-project references). | No server-side multi-tenant enforcement yet. | Organization/project membership checks on every `/api/v1` route + PostgreSQL RLS; admin-owned retention policy (no silent auto-deletion). |

---

## 2. Cryptographic Integrity Truthfulness Rule
SHA-256 batch hashes (`chain_of_custody_report.py`), HMAC-SHA256 `.sig` sidecars (`gateway_bridge.py`), and any future ledger anchors prove **integrity after recording**. They **never** independently prove that:
- A field reading was physically accurate or free from sensor fouling/human error,
- The device clock was untampered during offline capture, or
- The named technician physically held the instrument without authenticated identity + custody controls.
