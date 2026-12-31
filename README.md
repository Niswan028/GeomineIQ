# GeoMineIQ

### From fragmented mine records to traceable answers and report drafts.

**GeoMineIQ is an AI-assisted geological, mining, and production document intelligence prototype for SIH 2026 problem statement 26023.** It brings document ingestion, evidence search, report drafting, and topic discovery into one reviewable workflow for the CMPDI / Coal India Limited problem context.

[**Open the live demo →**](https://geomineiq.netlify.app/dashboard) · [Problem statement: SIH 26023](https://www.sih.gov.in/) · [View the source](https://github.com/Niswan028/GeomineIQ)

> **Prototype disclosure:** This is an independent hackathon project. It is not commissioned or endorsed by the Ministry of Coal, CMPDI, Coal India Limited, or its subsidiaries. The hosted app includes seeded demonstration records. Figures and benchmark values shown in the demo are not official operational data or independently audited results.

---

## The challenge

CMPDI and CIL subsidiaries compile geological and mining information for operational reporting and high-priority administrative and parliamentary inquiries. Relevant facts may sit across scanned PDFs, digital documents, spreadsheets, images, and historical archives. Manual compilation can take time, depend on individual expertise, introduce transcription errors, and make past information difficult to retrieve quickly.

## The GeoMineIQ approach

GeoMineIQ turns those scattered records into searchable, traceable evidence. Users can ingest supported files, inspect extracted content, ask questions over the indexed corpus, and prepare draft reports that point back to source documents and pages. The system is designed around **reviewability**: extracted figures should remain traceable to their evidence, and a person should verify the final report.

### One workflow, three SIH deliverables

| SIH deliverable | What GeoMineIQ provides | Current prototype implementation |
|---|---|---|
| **1. Automated report generation** | Draft geological, production, and parliamentary-style reports from indexed records; include source references and export a report. | Report templates and compiler, source metadata, PDF export, and cross-document reconciliation routes. |
| **2. Word cloud and topic identification** | Surface common terms and explore mining, geology, production, and compliance themes. | Corpus term-frequency word cloud, domain vocabulary, c-TF-IDF-style term weighting, and fixed rule-based topic groups. This is **BERTopic-style**, not a trained production BERTopic deployment. |
| **3. AI query and response** | Search across document chunks, return a concise answer, and show supporting source passages. | Hybrid retrieval, query API, traceability metadata, and optional Groq/Gemini answer synthesis with a deterministic fallback. |

### What a reviewer can try

1. Open the [dashboard](https://geomineiq.netlify.app/dashboard) and review the seeded demo corpus and production / geology views.
2. Visit [Document Ingestion](https://geomineiq.netlify.app/upload) to inspect the upload workflow for supported PDFs, images, spreadsheets, Word files, and text files.
3. Open [Topics & Word Cloud](https://geomineiq.netlify.app/topics) to see term discovery and the current topic groups.
4. Try [Grounded Inquiry](https://geomineiq.netlify.app/chat) to inspect evidence-backed question answering and source references.
5. Open [Report Generator](https://geomineiq.netlify.app/reports) to review the report workflow and output format.

The seeded corpus lets reviewers explore the interface without supplying records. It should not be mistaken for evidence that the displayed figures were extracted from official documents.

## How it works

```mermaid
flowchart TD
    A[Scanned PDFs, digital files, images, spreadsheets] --> B[Text extraction and OCR]
    B --> C[Normalize, chunk, and index with source metadata]
    C --> D[Hybrid evidence retrieval]
    D --> E[Grounded query responses]
    C --> F[Topic groups and word cloud]
    C --> G[Draft reports and reconciliation]
    E --> H[Human review against source pages]
    F --> H
    G --> H
```

## Measurable outcomes

The SIH brief asks for quantified reductions in preparation time, extraction accuracy, and repetitive-work automation. GeoMineIQ exposes prototype metrics, but those values must be read with their dataset and method in mind.

| Outcome | How it should be measured | Status in this repository |
|---|---|---|
| Report preparation time | Compare median time for the same report task manually and with GeoMineIQ: `(manual − assisted) / manual × 100`. | A demo benchmark is implemented. The displayed **under 32 seconds** and **99.8% reduction** claims depend on a small seeded corpus and stated manual baseline; they are not field-trial results. |
| Structured extraction accuracy | Score field-level exact matches against reviewed labels; report precision, recall, and F1 separately by file type and field. | A 31-annotation prototype benchmark is present and reports **96.7% F1**. Treat it as preliminary until the corpus, labels, and repeatable run are independently reviewed. |
| Workflow automation coverage | Count eligible repetitive steps completed by the system divided by all eligible steps in a defined workflow. | The application includes automated ingestion, retrieval, topic, and report paths. A production-wide coverage percentage has not been established. |
| Inquiry response time | Measure end-to-end response time for a representative question set, including retrieval and answer generation. | Retrieval and query timings are exposed by the API; no organization-wide baseline is claimed. |

**For evaluation:** use the same task and documents for the manual and assisted baseline; publish document provenance and permission, labeled fields, sample size, hardware, repeated runs, and error categories. Separate digital PDFs, degraded scans, images, and spreadsheet tables. Do not call prototype results an official CMPDI/CIL audit.

## Requirement-to-solution map

| Problem statement need | GeoMineIQ response | Evidence / next validation |
|---|---|---|
| Process scanned and digital records from multiple file types | PDF text extraction, OCR, image processing, spreadsheet parsing, and Word text extraction. | Upload representative files of each supported type and review extracted text and tables. |
| Reduce manual report compilation | Report templates and compiler assemble draft production, geology, and parliamentary-style content. | Compare a fixed report task against a documented manual baseline. |
| Improve validation and traceability | Source document, page, section, and extraction metadata are carried through retrieval and report features; reconciliation can expose conflicting values. | Verify citations and conflict handling against labeled, independently checked documents. |
| Retrieve information for parliamentary and administrative inquiries | Query endpoint retrieves relevant chunks and returns traceability information. | Evaluate answer correctness, citation precision, and abstention on questions with missing evidence. |
| Support future scaling across subsidiaries | Modular routes and MongoDB persistence provide a starting point for integration. | Subsidiary workflow, ERP, identity, deployment, and access-control integrations remain future stakeholder work. |

## Architecture and stack

- **Frontend:** React 19, Vite, Tailwind CSS, Recharts, ReactFlow, and browser speech input.
- **Backend:** Node.js, Express, and Mongoose.
- **Document extraction:** pdf-parse, PyMuPDF rasterization helper, Tesseract.js OCR, SheetJS, and Mammoth.
- **Retrieval and embeddings:** chunking, transformer embeddings, and hybrid search logic in the backend.
- **Storage:** MongoDB when configured; in-memory data supports local demonstration.
- **Answer synthesis:** optional Groq or Gemini providers; deterministic fallback when they are not configured.
- **Integrity:** SHA-256 hashes are used in document/report integrity features. Hashes detect changes to hashed content; they do not by themselves prove document authenticity or provide a complete security/audit system.

## Run locally

### Requirements

- Node.js and npm
- Python 3 for the scanned-PDF rasterization helper
- MongoDB is optional for local demonstration

### Backend

```powershell
cd backend
npm install
npm start
```

The API listens on port `5000`. Optional settings go in `backend/.env`:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/geomineiq
GROQ_API_KEY=
GEMINI_API_KEY=
```

### Frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Vite prints the local URL. The frontend defaults to `http://localhost:5000/api`. To change it, create `frontend/.env.local`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

AI provider keys are optional. When enabled, requests may leave the local environment for the selected provider; do not send confidential records without an approved data-handling design.

### Key API routes

| Capability | Route |
|---|---|
| Upload and process a document | `POST /api/upload` |
| Ask a question over the corpus | `POST /api/query` |
| List report templates | `GET /api/reports/templates` |
| Compile reports | `POST /api/reports/compile` |
| Read topic groups | `GET /api/topics` |
| Read word-cloud terms | `GET /api/wordcloud` |
| Read prototype SIH metrics | `GET /api/metrics/sih` |

Route implementations and request payloads are under `backend/routes/`.

## Phased delivery plan

| Phase | Work | Completion evidence |
|---|---|---|
| **1. Requirement analysis** | Confirm report types, data owners, roles, review points, and formats with representative users. | Agreed workflows, field definitions, and acceptance criteria. |
| **2. Digitization and preprocessing** | Ingest historical and current records; extract text, OCR scans, normalize tables, and preserve source references. | Per-file extraction checks and a permission-cleared evaluation corpus. |
| **3. Platform development** | Build report generation, topic discovery, evidence retrieval, and reviewer correction paths. | Repeatable end-to-end demo on labeled data. |
| **4. System testing** | Measure field accuracy, citation quality, latency, failure modes, and security behavior. | Published test method, results, and known limitations. |
| **5. Workflow integration** | Pilot with an approved CIL subsidiary workflow; connect enterprise systems only after authorization. | Stakeholder acceptance, access controls, and operational runbook. |
| **6. Training and continuous improvement** | Train users, collect corrections, monitor errors, and update models/rules and templates. | Training materials, feedback loop, versioned releases, and periodic evaluation. |

The repository currently demonstrates software and UI workflows; it does not claim completed Ministry/CMPDI/CIL integration, user training, or production deployment.

## Current limitations

- The bundled corpus and visible dashboard figures include seeded demonstration data.
- Report compilation contains fallback values. Review the evidence source before using any generated figure; missing evidence should be made explicit in future production hardening.
- Topic identification uses fixed domain rules and term weighting. The displayed grouping is exploratory, not a fully trained or independently validated topic model.
- Optional Groq/Gemini synthesis is not air-gapped. The live frontend and backend deployment are not proof of a sovereign on-premises installation.
- OCR can misread digits, units, table boundaries, and geological notation. Every important figure needs human verification against the cited page.
- No CIL subsidiary, SAP/ERP, Ministry identity, or production access-control integration is claimed.

## Roadmap

- [ ] Make seeded, uploaded, extracted, corrected, and verified values visibly distinct in the UI.
- [ ] Prevent silent fallback figures in reports; return an explicit “evidence not found” state instead.
- [ ] Publish a reproducible, permission-cleared evaluation set and benchmark instructions.
- [ ] Measure extraction, citation, query, report, and automation outcomes by document type.
- [ ] Validate topic labels and coherence against reviewed data and describe the algorithm precisely.
- [ ] Add end-to-end coverage for supported formats, malformed files, and evidence-absence cases.
- [ ] Complete security, privacy, access-control, retention, and deployment reviews before any real organizational use.
- [ ] Pilot workflow integration and user training with authorized CIL/CMPDI stakeholders.

## Contributing

Issues and pull requests are welcome. Include the workflow, reproduction steps, expected behavior, and a sanitized sample when useful. Never commit credentials, confidential mine records, personal information, or unapproved government documents.

## License

Check for a repository license file before reusing this code. If no license file is present, reuse permissions have not been granted.
