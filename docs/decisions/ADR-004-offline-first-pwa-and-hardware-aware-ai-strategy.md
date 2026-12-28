# ADR-004: Offline-First PWA Storage and Hardware-Aware AI Strategy

- **Date:** 2026-12-09
- **Status:** Partially Accepted (Stages 1–2 PWA/Dexie Implemented) / Proposed (Stage 3+ Sync & AI)
- **Context:** Field research in Ghana, West Africa, and the United States documents widespread connectivity blackouts, low-resource devices, and high-end multi-sensor workflows alike.
- **Problem Being Addressed:** Streamlit cannot render or persist reliably offline without a running Python server, while unverified AI/hardware assumptions (heavy SLMs, iOS Web Bluetooth, closed-app Background Sync) risk breaking core fieldwork on constrained or restricted devices.
- **Considered Alternatives:**
  1. Build native Android/iOS apps separately from a web dashboard.
  2. Mandate on-device SLMs and Web Bluetooth as hard prerequisites for all users.
  3. Adopt the Stage 1–2 React + TypeScript + Workbox + Dexie/IndexedDB PWA as the core cross-platform offline client, keep deterministic/manual workflows 100% functional without AI or BLE hardware, and gate local AI/sensor adapters behind capability detection and device benchmarks.
- **Selected Approach:** Option 3 — offline-first PWA core with optional, capability-gated AI/hardware enhancements (with streaming >50 MiB recovery planned for Stage 3 and native-bridge evaluation for iOS BLE in Stage 8).
- **Rationale:** Maximizes reach across phones, tablets, and laptops without splitting codebases, ensures deterministic reliability in low-resource settings, and avoids committing large AI model weights to Git.
- **Trade-offs:** Browser storage remains subject to OS/browser quotas and lacks turnkey native iOS BLE/Background Sync without an optional native wrapper.
- **Consequences:** Model weights stay out of Git (manifest + SHA-256 download); deterministic SOP search (`FieldAcademy`) ships before generative RAG (`FieldBrain`).
- **Dependencies:** `docs/phase2/ARCHITECTURE.md`, `docs/architecture/OFFLINE_ARCHITECTURE.md`, `docs/architecture/AI_ARCHITECTURE.md`.
- **Conditions for Reconsideration:** Revisit a thin Capacitor native shell if physical iOS field testing in Stages 8/14 requires direct BLE sonde pairing or stronger background persistence.
