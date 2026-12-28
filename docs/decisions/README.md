# Architecture Decision Records (ADRs)

This directory tracks consequential architectural and governance decisions for **FieldTech Pro** and **FieldTech Pro 2.0**.

## Relationship to Stage 1 ADRs
- [docs/phase2/ARCHITECTURE.md](../phase2/ARCHITECTURE.md) contains **Stage 1 ADRs 01–07** (covering Browser App, Dexie Local Storage, Workbox Offline Shell, FastAPI/PostgreSQL Backend, OIDC/RBAC/7-Day Lease, Idempotent Sync, and Portable Backups). Those remain authoritative for Phase 2 PWA technical contracts.
- This folder (`docs/decisions/`) adds **repository-level and cross-cutting Phase 0 ADRs** governing directory structure, product scope exclusions, `FieldGuard` consolidation, and hardware-aware AI readiness.

## ADR Index

| ID | Title | Date | Status |
|---|---|---|---|
| [ADR-001](ADR-001-repository-structure-and-dual-stack-coexistence.md) | Repository Structure and Dual-Stack Coexistence | 2026-12-09 | Accepted |
| [ADR-002](ADR-002-unified-modular-platform-and-scope-boundaries.md) | Unified Modular Platform and Mandatory Modeling Exclusions | 2026-12-09 | Accepted |
| [ADR-003](ADR-003-fieldguard-shared-verification-engine.md) | FieldGuard as Shared Verification Engine (Replacing Ground-Truth-Guard) | 2026-12-09 | Accepted (Identity) / Proposed (Extraction) |
| [ADR-004](ADR-004-offline-first-pwa-and-hardware-aware-ai-strategy.md) | Offline-First PWA Storage and Hardware-Aware AI Degradation Strategy | 2026-12-09 | Partially Accepted (Stages 1–2) / Proposed (AI & Stage 3+) |

## Standard ADR Template
New ADRs must record: **Decision Title**, **Date**, **Status** (`Proposed` | `Accepted` | `Partially Accepted` | `Superseded` | `Rejected`), **Context**, **Problem Being Addressed**, **Considered Alternatives**, **Selected Approach**, **Rationale**, **Trade-offs**, **Consequences**, **Dependencies**, and **Conditions for Reconsideration**.
