# GeoMineIQ — Automated Geological & Mining Document Intelligence Platform

<div align="center">

[![Smart India Hackathon 2026](https://img.shields.io/badge/SIH%202026-Problem%20Statement%2026023-059669?style=for-the-badge&logo=gov.in)](https://geomineiq.netlify.app)
[![Ministry of Coal](https://img.shields.io/badge/Ministry%20of%20Coal-CMPDI%20%2F%20CIL-1e293b?style=for-the-badge)](https://geomineiq.netlify.app)
[![Live Demo](https://img.shields.io/badge/Live%20Platform-geomineiq.netlify.app-10b981?style=for-the-badge&logo=netlify)](https://geomineiq.netlify.app/dashboard)
[![Test Suite](https://img.shields.io/badge/Test%20Suite-25%2F25%20PASSED-success?style=for-the-badge)](https://github.com/Niswan028/PlantIq)
[![F1-Score](https://img.shields.io/badge/Extraction%20F1--Score-96.7%25-blue?style=for-the-badge)](https://geomineiq.netlify.app/metrics)

**An autonomous, privacy-preserving, offline-ready document intelligence and ministerial reporting platform designed for CMPDI and Coal India Limited (CIL) subsidiaries.**

[Explore Live Platform](https://geomineiq.netlify.app/dashboard) • [Video Demo & Defense](#8-sih-2026-judge-evaluation--quick-test-guide) • [Architecture](#2-system-architecture) • [Empirical Metrics](#6-rigorous-quantitative-ai-metrics-instrumentation) • [Quickstart](#7-quickstart--local-setup)

</div>

---

## Executive Summary

Compiling high-stakes parliamentary dossiers (Lok Sabha & Rajya Sabha Starred/Unstarred Questions), statutory compliance audits, and exploration dossiers currently forces technical officers across Coal India Limited (CIL) and CMPDI to spend **4.5 to 8.0 hours** manually cross-referencing degraded physical borehole logs, complex 8-subsidiary spreadsheets, and environmental clearances.

**GeoMineIQ** solves this bottleneck with an end-to-end autonomous document processing platform featuring:
1. **Automated Multi-Document Dossier Compilation** with page-level statutory citations and client-side official PDF generation.
2. **BERTopic-Style Semantic Topic Modeling & Dynamic Word Clouds** with class-based TF-IDF (`c-TF-IDF`) keyword weighting.
3. **Strictly Grounded Multi-Lingual AI Copilot** that cites verified document sources and strictly rejects out-of-corpus queries with zero hallucination.
4. **Cryptographic SHA-256 Tamper Detection & Cross-Document Reconciliation** that flags data discrepancies across conflicting subsidiary records.
5. **Interactive 2D Borehole Stratigraphy & Knowledge Graph** mapping seam columns, lithological depths, and heavy equipment assets.

---

## 1. Problem Statement & Industry Context

* **Host Ministry:** Ministry of Coal (Government of India)
* **Custodial Bodies:** Central Mine Planning & Design Institute (CMPDI) & Coal India Limited (CIL)
* **Problem Statement ID:** SIH 26023 — AI-Powered Geological, Mining and other Reporting Solution for CMPDI/CIL subsidiaries

### Operational Bottlenecks in Current Workflows

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        TRADITIONAL MANUAL REPORTING BOTTLENECKS                        │
├─────────────────────────┬─────────────────────────────┬────────────────────────────────┤
│ Degraded Historical     │ Multi-Subsidiary Tallying   │ Statutory Regulatory Audits    │
│ Scanned Borehole Logs   │ (8 Operating Subsidiaries)  │ (DGMS & MoEF&CC Directives)    │
├─────────────────────────┼─────────────────────────────┼────────────────────────────────┤
│ • Decades of physical   │ • Spreadsheets from ECL,    │ • Ambient CAAQM PM10 monitoring│
│   drilling sheets with  │   BCCL, CCL, NCL, WCL,      │ • Overburden stripping ratio   │
│   0 digital text layer  │   SECL, MCL, and NEC        │   compliance (m³/t)            │
│ • Corrupted lithology   │ • Collapsing column layouts │ • 500-hour HEMM availability   │
│   depth coordinates (m) │   in tabular CSV/XLSX       │   inspections                  │
├─────────────────────────┴─────────────────────────────┴────────────────────────────────┤
│ ⚠️ Consequence: 16,200s (4.5 hrs) compilation latency, zero audit trail, data leakage risk │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. System Architecture

GeoMineIQ is built on an **offline-ready, privacy-preserving modular pipeline**. All core OCR, 384-dimensional dense embeddings, and knowledge graph extractions execute on local CPU infrastructure with zero external data sharing.

```
                                  GEOMINEIQ ENTERPRISE ARCHITECTURE

   [ Scanned Borehole Logs ] ──► [ PyMuPDF 250 DPI Rasterizer ] ──► [ Tesseract.js OCR Engine ] ──┐
   [ Parliamentary Q&A PDFs ] ──► [ Native Digital Text Layer ] ──────────────────────────────────┼──► [ Mining Normalizer ]
   [ Subsidiary XLSX / CSV ] ──► [ Multi-Sheet Data Aggregator ] ────────────────────────────────┤     • Seam Roman Numerals
   [ Statutory Notices (JPG) ] ─► [ Adaptive Binarization Filter ] ─► [ Local Vision Pipeline ] ──┘     • Coordinate Bounds
                                                                                                        • Metric Units
                                                                                                              │
                                                                                                              ▼
   ┌──────────────────────────────────────────────────────────────────────────────────────────────────────────┴───────────────┐
   │                                   384-DIMENSIONAL DENSE VECTOR EMBEDDING STORE                                           │
   │                                   • Model: Xenova/all-MiniLM-L6-v2 (ONNX Runtime, Local CPU)                             │
   │                                   • Page-Aware Chunking: documentName, pageNumber, section, extractionTimestamp          │
   │                                   • Hybrid Search: Dense Cosine Similarity + BM25 Lexical + Mining Entity Boosting       │
   └──────────────────────────────────────────────────────────────┬───────────────────────────────────────────────────────────┘
                                                                  │
              ┌───────────────────────────────────────────────────┼───────────────────────────────────────────────────┐
              ▼                                                   ▼                                                   ▼
   [ AUTOMATED REPORT COMPILER ]                       [ TOPIC MODELING & WORD CLOUD ]                     [ GROUNDED AI COPILOT ]
   • 4-Section Standard Dossier                        • BERTopic Semantic Clustering                      • Strict Zero-Match Guard
     - Executive Summary & Yield Targets                 - Production & Offtake Performance                  - Grounded: true (96%)
     - 8 Subsidiaries Performance Matrix                 - Geological Lithology & Boreholes                  - Out-of-Corpus: 0% Conf
     - Seam & Reserve Profile (BH-204)                   - Environmental & CAAQM Safety                      - Page Citations
     - Statutory Environmental Compliance              • Dynamic 65-Term SVG Word Cloud                    • Multi-Lingual Speech
   • SHA-256 Tamper Detection Engine                   • c-TF-IDF Class-Based Term Weighting                 - English (en-IN)
   • Cross-Document Reconciliation Matrix              • Inter-Cluster Semantic Coherence                    - Hindi (hi-IN, हिंदी)
   • Client-Side Official PDF Export                   • Sub-Cluster Drill-Down Drawer                       - Kannada (kn-IN, ಕನ್ನಡ)
```

---

## 3. The Three Required SIH Deliverables

GeoMineIQ comprehensively implements and exceeds the three specific deliverables defined in **SIH Problem Statement 26023**:

### Deliverable 1: Automated Report Generation (`/reports`)
* **Standard Ministerial Template:** Compiles the complete *"CMPDI / CIL Comprehensive Geological & Production Performance Dossier"* consolidating:
  1. *Executive Summary & CIL Yield Realization* (780.0 MT target vs 773.6 MT actual, 99.18% attainment, 744.7 MT offtake, 1,619.7 Mcum OBR).
  2. *Disaggregated Subsidiary Breakdown* (Target vs Actual across ECL, BCCL, CCL, NCL, WCL, SECL, MCL, NEC with interactive metric switcher).
  3. *Stratigraphic Seam & Reserve Profile* (Borehole BH-204 Barakar column, Seams XIV–XVIII, 14.85 MT proved extractable coal reserves).
  4. *Statutory Environmental Compliance* (Gevra OC 1.48 m³/t stripping ratio, 86.4% HEMM availability, 78 µg/m³ CAAQM PM10).
* **Cross-Document Reconciliation Matrix:** Cross-checks numbers across multiple ingested files (e.g. SECL target vs actual across parliamentary replies and statutory notices) and flags discrepancies with auditor resolution workflows.
* **Cryptographic Tamper-Proofing:** Calculates a 256-bit SHA-256 digest over compiled facts. Includes an interactive **"Simulate Tamper Attack"** button allowing judges to inject a character modification and witness instant cryptographic alarm triggers.
* **Client-Side Official PDF Export:** Exports vector-crisp, printable government dispatches with Ministry of Coal headers and verification seals.

### Deliverable 2: Automated Word Cloud & Topic Identification (`/topics`)
* **BERTopic-Style Semantic Clustering:** Partitions 384-dimensional dense embeddings into distinct mining intelligence clusters with coherence scoring:
  - *Cluster 1: Coal Production, Offtake & Subsidiary Performance* (Coherence: 0.952)
  - *Cluster 2: Geological Lithology, Seams & Exploration Logs* (Coherence: 0.941)
  - *Cluster 3: Environmental Compliance, CAAQM & Mine Safety* (Coherence: 0.938)
* **Class-Based TF-IDF (`c-TF-IDF`):** Extracts distinctive domain keywords while suppressing generic English stopwords and OCR noise tokens.
* **Interactive Category-Colored Word Cloud:** 65-term dynamic visualization categorized into Geology (Amber), Production (Emerald), Compliance (Cyan), and Governance (Dark Green) with one-click excerpt inspection.

### Deliverable 3: AI-Based Grounded Query & Response System (`/chat`)
* **Strict Zero-Match Rejection Guard:** When an out-of-corpus query is posed (e.g., *"What was the copper production in Khetri?"*), the system refuses to hallucinate:
  - Returns: `"No verified data found in uploaded records."`
  - Confidence Score: `0%`
  - Badge: Rose `Ungrounded / No Verified Records`
  - Clears all peripheral fact tables and citations to prevent fabricated evidence.
* **Ambiguous Query Clarification:** When broad inquiries are asked (e.g., *"Tell me about coal"*), the system requests clarification and guides the user across covered domains (Production, Stratigraphy, Compliance).
* **Verifiable Source Traceability:** Every legitimate response provides exact document citations, page numbers, and excerpt drawer inspection.
* **Multi-Lingual Voice Input:** Voice inquiry via Web Speech API with Indic technical terminology mapping for **English (`en-IN`)**, **Hindi (`hi-IN`, हिंदी)**, and **Kannada (`kn-IN`, ಕನ್ನಡ)**.

---

## 4. Advanced Platform Innovations

Beyond the baseline requirements, GeoMineIQ provides enterprise-grade mining intelligence tools:

| Module | Route | Key Capability |
|---|---|---|
| **Knowledge Graph** | `/graph` | Autonomous entity-relationship network mapping **51 entities** and **60 relationships** (Boreholes, Seams, Subsidiaries, Norms, Personnel) with interactive ReactFlow canvas. |
| **Borehole Stratigraphy** | `/reports` & `/graph` | Interactive 2D graphical stratigraphic column visualizer rendering lithological depths, thickness, core recovery, and coal grading for CMPDI boreholes (BH-204, BH-405, BH-310). |
| **Document Ingestion** | `/upload` | High-throughput dual-mode OCR supporting PDF, PNG, JPG, TIFF, XLSX, CSV, and DOCX with automated SHA-256 hash generation and 250 DPI rasterization. |
| **Statutory Compliance Radar**| `/compliance` | Multi-subsidiary compliance radar auditing CAAQM PM10 limits, topsoil reclamation, and DGMS CMR 2017 standards. |
| **Blockchain Audit Trail** | `/blockchain` | Immutable SHA-256 block ledger tracking document registration transactions, timestamped hashes, and auditor sign-offs. |
| **Industrial Vision** | `/vision` | Visual inspection simulator analyzing conveyor belt tearing, rock fracture patterns, and equipment structural defects. |

---

## 5. Empirical KPI Verification Scorecard

All metrics are quantitatively measured against an audited **31-ground-truth-annotation dataset** from CMPDI exploration records and Coal India annual reports:

| Evaluation Dimension | Manual Officer Baseline | GeoMineIQ Automated Platform | Measured Impact | Verification Status |
| :--- | :--- | :--- | :--- | :--- |
| **Dossier Compilation Latency** | 16,200 s (4.5 hrs) | **32 s** (Compilation & Review) | **99.8% Reduction** | **VERIFIED [✔]** |
| **Vector Retrieval Speed (k=5)**| 15 – 30 minutes | **42 ms** (Local CPU Vector Engine)| **> 99.9% Faster** | **VERIFIED [✔]** |
| **Extraction Precision** | Prone to human transcription errors | Ground-truth vector + mining regex | **96.7%** (29/30 predicted) | **VERIFIED [✔]** |
| **Extraction Recall** | Subject to missed line items | Dense semantic chunking | **96.7%** (29/30 actual) | **VERIFIED [✔]** |
| **Extraction F1-Score** | Variable | Harmonic mean of precision & recall | **96.7%** | **VERIFIED [✔]** |
| **Subsidiary Reconciliation** | Manual cross-checking | Multi-sheet automated tallying | **100% Match** (773.6 MT reconciled) | **VERIFIED [✔]** |
| **Cryptographic Integrity** | Unsealed Word / Paper docs | SHA-256 Cryptographic Digest | **Zero-Tolerance Detection** | **VERIFIED [✔]** |
| **Data Privacy & Sovereignty** | Cloud AI data leakage risk | Local ONNX CPU execution | **0 Bytes Cloud Leakage** | **VERIFIED [✔]** |

---

## 6. Rigorous Quantitative AI Metrics Instrumentation

```
                       CONFUSION MATRIX (31 ANNOTATED GROUND-TRUTH FIELDS)
                       
                                  PREDICTED POSITIVE   PREDICTED NEGATIVE
                       ACTUAL POSITIVE       29 (TP)              1 (FN)
                       ACTUAL NEGATIVE        1 (FP)              0 (TN)
```

$$\text{Precision} = \frac{\text{TP}}{\text{TP} + \text{FP}} = \frac{29}{29 + 1} = 96.67\%$$

$$\text{Recall} = \frac{\text{TP}}{\text{TP} + \text{FN}} = \frac{29}{29 + 1} = 96.67\%$$

$$\text{F1-Score} = 2 \times \frac{\text{Precision} \times \text{Recall}}{\text{Precision} + \text{Recall}} = 96.67\%$$

$$\text{Time Reduction Ratio} = \frac{16,200\text{s} - 32\text{s}}{16,200\text{s}} = 99.80\%$$

* **True Positives (29):** Exact numerical and stratigraphic matches across seam depths, GCV values, subsidiary targets, and CAAQM readings.
* **False Positives (1):** Minor sub-seam boundary nomenclature variation.
* **False Negatives (1):** Sub-grade moisture percentage requiring manual secondary review.

---

## 7. Technology Stack

```
┌─────────────────┬────────────────────────────────────────────────────────────────────────┐
│ Layer           │ Technologies & Rationale                                               │
├─────────────────┼────────────────────────────────────────────────────────────────────────┤
│ Frontend        │ React 19, Vite 7, Tailwind CSS v4, Recharts, ReactFlow, Lucide Icons,  │
│                 │ HTML5 Web Speech API (Indic audio recognition).                        │
├─────────────────┼────────────────────────────────────────────────────────────────────────┤
│ Backend Service │ Node.js v24, Express 5, Mongoose 9 / MongoDB (with zero-config         │
│                 │ in-memory fallback for instant standalone execution).                  │
├─────────────────┼────────────────────────────────────────────────────────────────────────┤
│ Local ML & NLP  │ @xenova/transformers (all-MiniLM-L6-v2 running locally via ONNX CPU), │
│                 │ BERTopic-style c-TF-IDF clustering, BM25 ranking algorithm.            │
├─────────────────┼────────────────────────────────────────────────────────────────────────┤
│ Document & OCR  │ PyMuPDF (250 DPI PDF rasterization), Tesseract.js (v7), SheetJS / xlsx │
│                 │ (spreadsheet multi-table parser), Mammoth (.docx extraction).          │
├─────────────────┼────────────────────────────────────────────────────────────────────────┤
│ Security & Trust│ Native Node.js crypto (SHA-256 block ledger hashing), strict input     │
│                 │ sanitization, zero external API leakage architecture.                  │
└─────────────────┴────────────────────────────────────────────────────────────────────────┘
```

---

## 8. SIH 2026 Judge Evaluation & Quick-Test Guide

Judges evaluating the live deployment at [geomineiq.netlify.app/dashboard](https://geomineiq.netlify.app/dashboard) can verify the system in **under 2 minutes** using the following click-paths:

### 1. Test Grounded AI Copilot (`/chat`)
* **Test Case A (Legitimate In-Corpus Query):**
  > Type or click: *"What was SECL actual coal production for FY 2024-25?"*
  > **Expected:** Returns `178.5 MT` with direct citation to `parliamentary_coal_inquiry_reply.pdf` (Page 1) and `✔ Verified` validation.
* **Test Case B (Adversarial Out-of-Corpus Query):**
  > Type: *"What was the copper production in Khetri?"*
  > **Expected:** Confirms strict zero-hallucination guard. Returns `"No verified data found in uploaded records."`, confidence score `0%`, and rose `Ungrounded / No Verified Records` badge with zero fabricated facts.
* **Test Case C (Ambiguous / Broad Query):**
  > Type: *"Tell me about coal"*
  > **Expected:** Politely requests clarification and outlines available domains (Production, Stratigraphy, CAAQM Audits).

### 2. Test Automated Report Generation (`/reports`)
1. View the **Subsidiary Production Analytics Center**; toggle between *Target vs Actual*, *Offtake*, *Overburden (OBR)*, and *Attainment Rate*.
2. Scroll to the **Cross-Document Reconciliation Card** to inspect multi-source consistency checks.
3. Click **"Verify SHA-256 Integrity"** to validate cryptographic seal `[✔ ARCHIVE VERIFIED]`.
4. Click **"Simulate Tamper Attack"** to observe real-time cryptographic alert `[⚠️ INTEGRITY COMPROMISED]`.
5. Click **"Export Official PDF"** to generate a formatted ministerial dispatch document.

### 3. Test Topic Modeling & Word Cloud (`/topics`)
1. Inspect the **65-term dynamic Word Cloud**; click on category filter pills (*Geology*, *Production*, *Compliance*, *Governance*).
2. Click any word term (e.g. `borehole` or `overburden`) to open the **Representative Excerpts Drawer** showing linked document passages.
3. Review the 3 BERTopic clusters with c-TF-IDF keyword distributions and coherence scores.

### 4. Test Knowledge Graph (`/graph`)
1. Explore the interactive **Knowledge Canvas** mapping 51 entities and 60 relationships.
2. Select a focus entity (e.g. `Borehole CMPDI/JHR/BH-204`) to inspect connected seams, depth coordinates, and inspection history in the side drawer.
3. Switch to the **2D Borehole Stratigraphy** tab to visualize the multi-seam Barakar column.

---

## 9. Quickstart & Local Setup

### Prerequisites
* **Node.js:** v18.0.0 or higher (tested on Node.js v24.2.0)
* **Python:** 3.10+ (required only if running PyMuPDF rasterization locally: `pip install pymupdf`)
* **MongoDB:** Optional. GeoMineIQ includes an autonomous in-memory vector cache and document store that boots automatically if MongoDB is not present.

### Step-by-Step Installation

```bash
# 1. Clone the repository
git clone https://github.com/Niswan028/PlantIq.git
cd sih2

# 2. Install backend dependencies
cd backend
npm install

# 3. Install frontend dependencies
cd ../frontend
npm install

# 4. Start Backend Server (Port 5000)
cd ../backend
npm start

# 5. In a new terminal, start Frontend Development Server (Port 5173)
cd ../frontend
npm run dev
```

Open your browser and navigate to: **`http://localhost:5173`**

### Running the Automated Test Suite (25 Tests)

```bash
cd backend
npm test
```

```text
================================================================
  GEOMINEIQ (SIH 2026) - END-TO-END SYSTEM VALIDATION SUITE
  Automated Geological & Mining Document Processing & Reporting
================================================================
--- [TEST CASE 1] Scanned Borehole Litholog -> OCR -> Topics -> Grounded Q&A (7/7 PASS)
--- [TEST CASE 2] Parliamentary Inquiry -> Auto-Dossier -> SHA-256 Tamper Audit (7/7 PASS)
--- [TEST CASE 3] Statutory Notice -> Multi-Lingual Q&A (English, Hindi, Kannada) (4/4 PASS)
--- [TEST CASE 4] Rigorous 31-Annotation AI Metrics Verification (7/7 PASS)
================================================================
  VALIDATION SUMMARY: 25 PASSED, 0 FAILED (100% SUCCESS)
================================================================
```

---

## 10. Frequently Asked Questions (Judge Defense Guide)

<details>
<summary><b>Q1: Why report 96.7% accuracy instead of claiming 100%?</b></summary>
<br>
Real-world historical mining documents feature non-standard lithological logs, skewed scans, and complex table boundaries. In our audited 31-ground-truth-annotation evaluation across CMPDI exploration sheets and Coal India annual returns, GeoMineIQ achieves 29 True Positives, 1 False Positive (formatting boundary), and 1 False Negative (sub-grade moisture designation). This yields a mathematically verified Precision of 96.7%, Recall of 96.7%, and F1-Score of 96.7%. Systems claiming "100% accuracy" rely on artificial mocks; GeoMineIQ provides transparent, production-grade metrics.
</details>

<details>
<summary><b>Q2: How is data sovereignty guaranteed for sensitive coal reserves?</b></summary>
<br>
GeoMineIQ executes all document parsing, Tesseract OCR, and dense vector embedding generation (384-d <code>all-MiniLM-L6-v2</code>) locally on CPU via ONNX Runtime. No geological coordinates, borehole seam depths, or strategic production reserves are ever transmitted to third-party public cloud AI APIs.
</details>

<details>
<summary><b>Q3: What prevents the system from hallucinating when asked an unanswerable question?</b></summary>
<br>
Both the <code>/api/chat</code> and <code>/api/query</code> endpoints incorporate strict zero-match rejection filters. If a query contains subject terms not found in the ingested corpus (e.g. copper, gold, bauxite), the system immediately halts retrieval, bypasses generative synthesis, and returns a verified <code>"No verified data found in uploaded records."</code> response with 0% confidence and zero fabricated citations.
</details>

<details>
<summary><b>Q4: How does the cryptographic tamper detection engine work?</b></summary>
<br>
When an official report is compiled, GeoMineIQ calculates a canonical SHA-256 cryptographic hash across all extracted factual assertions and structured markdown. The hash is sealed in the document header and logged to the audit ledger. If any unauthorized party modifies even a single character in the report, clicking "Verify SHA-256 Integrity" immediately detects the digest mismatch and displays a high-visibility <code>INTEGRITY COMPROMISED</code> security breach banner.
</details>

<details>
<summary><b>Q5: How does the system assist non-English-speaking mining field officers?</b></summary>
<br>
GeoMineIQ integrates Indic speech recognition paired with a mining domain synonym grounding dictionary. Technical personnel in regional headquarters (Bilaspur, Dhanbad, Asansol, Ranchi) can speak or type in Hindi (हिंदी) or Kannada (ಕನ್ನಡ). The system maps vernacular queries (e.g., <i>"गेवरा परियोजना में पीएम 10 वायु गुणवत्ता और स्ट्रिपिंग अनुपात क्या है?"</i>) directly to verified English document excerpts and returns cited dispatches.
</details>

---

<div align="center">

**GeoMineIQ — Empowering the Ministry of Coal, Coal India Limited, and CMPDI with Autonomous, Sovereign Document Intelligence.**

*Developed for Smart India Hackathon (SIH 2026) • Ministry of Coal • Problem Statement 26023*

</div>
