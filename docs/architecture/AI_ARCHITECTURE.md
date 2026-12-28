# AI Infrastructure Readiness Assessment (Phase G)

**Guiding Principle:** FieldTech Pro must remain **100% operational for core fieldwork when AI features are unavailable, disabled, or unsupported by the user's device**. Deterministic validation (`FieldGuard`) and deterministic calculations (`FieldEngine`) are never replaced by probabilistic language models.

---

## 1. Current AI & Automation Footprint

| Capability | Current Status | Implementation & Limits |
|---|---|---|
| **Offline Speech-to-Text (`FieldVoice` precursor)** | **Optional / Experimental (Phase 1)** | `pages/1_Field_Data_Collection.py` & `edge_app/app.py` integrate `vosk.KaldiRecognizer`. Requires manually placing model files in `VOSK_MODEL_DIR` (`edge_app/models/vosk`). Browser `st.audio_input` support varies offline. |
| **Meter Display OCR (`FieldVision` precursor)** | **Optional / Experimental (Phase 1)** | Uses `Pillow` + `pytesseract` (`try_ocr_text_from_image`) + 6-parameter regex parser (`parse_meter_ocr`). Requires local Tesseract binary; lacks LCD seven-segment tuning or QR/barcode reading. |
| **Text-to-Speech SOP Readout** | **Implemented (Browser-Dependent)** | Embedded `window.speechSynthesis` HTML/JS in `pages/1_Field_Data_Collection.py`. Offline voice availability depends on OS installed TTS packs. |
| **Local SLMs & Offline RAG (`FieldBrain`)** | **Not Implemented (Proposed Stage 10)** | Proposal (`archive/proposals/FieldTech Pro Application Phase 2.docx`) suggests WebLLM / Transformers.js (`Gemma 3n`, `Phi-3`, `Mistral`, `EmbeddingGemma`), which remains unbenchmarked on target mobile devices. |

---

## 2. Evaluation Criteria & Architectural Requirements for Future AI (Stage 10)

Before adopting any local or remote AI runtime, Stage 10 must pass a formal feasibility benchmark across target phones, tablets, and laptops:
1. **Hardware Compatibility & Memory:** Verify WebGPU/Wasm availability (e.g., iOS Safari WebGPU memory caps vs. Android Chrome vs. Windows/macOS). Quantized 1B–3B `int4` models require ~1–3 GB free RAM and risk browser tab termination on 4 GB phones.
2. **Storage & Model Lifecycle:** Store models **outside Git** (`.gitignore` excludes `models/` and `edge_app/models/`). Manage downloads via versioned manifests with exact byte size, **SHA-256 checksum verification**, license metadata, and explicit user-initiated caching into IndexedDB/OPFS.
3. **Inference Speed, Battery & Thermals:** Reject unverified targets (such as blanket "30–70 tok/s" claims). Measure actual cold-start time, tokens/sec, battery drain, and thermal throttling on representative hardware.
4. **Licensing & Commercial Distribution:** Audit model weights (Apache 2.0, MIT, Gemma Terms, etc.) prior to bundling or distributing to utility/government users.
5. **Retrieval-First Architecture (`FieldAcademy` → `FieldBrain`):** Deliver fast, deterministic offline SOP search (BM25 / full-text index with exact section/page citations) **first**. Layer local RAG generation on top only when device budgets and citation/abstention evaluations pass.
6. **Structured Output Validation & Tool Calling:** Any AI-extracted measurement (OCR or voice-to-form) must pass strict **Zod schema validation** and **`FieldGuard` deterministic checks**, display side-by-side with source audio/photo evidence, and require explicit technician confirmation before saving.
7. **Prompt-Injection Defense:** Treat uploaded PDFs, DOCX manuals, and third-party SOPs as **untrusted text**—never permit retrieved document content to trigger autonomous state changes, rule overrides, or approvals.
8. **Optional Remote / Org-Hosted AI:** Support optional server-side or organization-hosted endpoints in connected mode without storing third-party AI API keys in client bundles or IndexedDB.

---

## 3. Strict Artifact Separation Policy
Keep these six artifact classes strictly separated in storage, backup, and Git:
1. **Application Source Code** (versioned in Git)
2. **AI Inference Runtimes** (pinned npm/Python packages)
3. **AI Model Weights** (external CDN/registry download, SHA-256 verified, cached locally, never in Git or project backups)
4. **Technical Knowledge Documents** (approved/versioned SOPs & manuals)
5. **User-Generated Field Records** (authoritative observations & evidence in Dexie/PostgreSQL)
6. **AI-Generated Outputs** (explicitly labeled as `ai_assisted`, unapproved until human review)
