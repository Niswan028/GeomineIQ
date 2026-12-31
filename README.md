# GeoMineIQ

**A prototype for geological, mining, and production document intelligence**  
Built for **Smart India Hackathon 2026 problem statement 26023**: *AI-powered geological, mining, and other reporting for CMPDI, Coal India Limited, and its subsidiaries.*

[![Live demo](https://img.shields.io/badge/Live%20demo-GeoMineIQ-0b8f63?style=for-the-badge)](https://geomineiq.netlify.app/dashboard)
[![SIH problem statement](https://img.shields.io/badge/SIH-26023-183153?style=for-the-badge)](https://www.sih.gov.in/)
[![Project status](https://img.shields.io/badge/Project-prototype-f0ad4e?style=for-the-badge)](#scope-and-data-notice)

> GeoMineIQ is an independent student prototype prepared for an SIH problem statement. It is not commissioned, endorsed, certified, or operated by the Ministry of Coal, CMPDI, Coal India Limited, or any subsidiary. The hosted demo and bundled corpus use demonstration data. Do not use its outputs for official decisions.

## Why GeoMineIQ

CMPDI and Coal India subsidiaries work with geological records, production returns, statutory documents, spreadsheets, scans, and archives. Finding and reconciling facts across those sources can take time and depend on manual review.

GeoMineIQ explores a workflow that ingests mixed documents, indexes their contents, helps users find relevant evidence, and assembles draft reports with source references. The goal is to make document-heavy reporting easier to review while keeping a human responsible for validating final figures.

## Live demo

Open the [GeoMineIQ dashboard](https://geomineiq.netlify.app/dashboard).

The dashboard exposes these prototype workflows:

1. **Document ingestion** — upload supported office, text, image, spreadsheet, and PDF files for extraction and indexing.
2. **Report generation** — create geological, production, and parliamentary-style draft reports with evidence metadata.
3. **Topics and word cloud** — surface frequent domain terms and group document chunks into mining-related categories.
4. **Grounded inquiry** — retrieve relevant indexed passages and show source references for a question.
5. **Knowledge graph and compliance views** — explore extracted entities and related operational views.

The live site is a demonstration. A visible screen or seeded result does not by itself prove that a workflow processed a real source document successfully.

## How it works

```text
PDFs, scans, images, spreadsheets, Word and text files
                         │
                         ▼
           Extraction, OCR and normalization
                         │
                         ▼
      Chunking, embeddings and document indexing
                         │
             ┌───────────┼───────────┐
             ▼           ▼           ▼
       Draft reports   Topics /    Evidence-based
       and exports     word cloud  question answering
             └───────────┼───────────┘
                         ▼
             Human review and correction
```

### Current implementation

- **Backend:** Node.js and Express.
- **Frontend:** React and Vite.
- **Document processing:** PDF text extraction, Tesseract.js OCR, spreadsheet parsing, and Word document text extraction.
- **Retrieval:** chunked document text, embeddings, and hybrid retrieval logic.
- **Persistence:** MongoDB when configured, with an in-memory mode for local demonstration.
- **AI answer synthesis:** optional Groq or Gemini integrations; a deterministic retrieval-based fallback is available when no provider is configured.
- **Exports:** browser-side PDF generation and report APIs.

The topic and word-cloud module uses domain vocabulary, term weighting, and fixed mining-domain classification rules. It is **BERTopic-style**; this README does not claim that a production BERTopic training pipeline is deployed.

## Run locally

### Requirements

- Node.js and npm
- Python 3 for the scanned-PDF rasterization helper
- MongoDB is optional for local demonstration; without it, the backend attempts to use its in-memory store

### Start the backend

```powershell
cd backend
npm install
npm start
```

The API listens on port `5000` by default. Optional settings can be placed in `backend/.env`:

```dotenv
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/geomineiq
GROQ_API_KEY=
GEMINI_API_KEY=
```

AI provider keys are optional. Keep any real keys in a local environment file and never commit them.

### Start the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Vite prints the local URL. The frontend defaults to `http://localhost:5000/api` for the backend. To use another API URL, create `frontend/.env.local`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

## Main API routes

| Capability | Route |
|---|---|
| Upload and process a document | `POST /api/upload` |
| Retrieve grounded answers | `POST /api/query` |
| List report templates | `GET /api/reports/templates` |
| Compile reports | `POST /api/reports/compile` |
| Read topic clusters | `GET /api/topics` |
| Read word-cloud terms | `GET /api/wordcloud` |
| Read SIH metrics | `GET /api/metrics/sih` |

Route implementations live under `backend/routes/`. Check the route code for the precise request payload before integrating another client.

## Evaluation and claims

Performance values shown in the dashboard or older documentation should be treated as **prototype or illustrative measurements** until reproduced from a published evaluation set. The current code includes a small predefined ground-truth corpus and fallback demonstration figures. Those do not independently establish production accuracy or guaranteed time savings.

A defensible evaluation should publish:

- test documents and provenance, with permission to use them;
- field-level labels and the scoring procedure;
- results split by digital PDFs, scanned PDFs, images, spreadsheets, and document type;
- OCR, extraction, retrieval, and report-generation errors separately;
- run environment, sample size, and repeatability details.

Do not describe a benchmark as an official CMPDI/CIL audit unless those organizations performed or approved it.

## Scope and data notice

This is a hackathon prototype, not an operational government system. The repository includes a seeded sample corpus and demo values so the UI can be explored without organizational records. Replace or clearly label such values before presenting results as document-derived.

The code supports optional external language-model providers. When those providers are enabled, the current setup is not fully air-gapped or entirely on-premises. A real deployment would require an approved hosting and data-handling design, access controls, security review, retention policy, and integration approval from the relevant organization.

Verify extracted figures against the cited source pages. OCR can misread digits, units, tables, and geological notation. Generated reports are drafts until reviewed by an authorized subject-matter expert.

## Roadmap

- [ ] Publish a reproducible evaluation corpus and benchmark procedure.
- [ ] Label seeded, uploaded, extracted, and human-verified data distinctly.
- [ ] Prevent report compilation from silently substituting fallback figures for missing evidence.
- [ ] Add end-to-end checks for supported file types and report workflows.
- [ ] Validate topic labels and scores against reviewed data and name the method precisely.
- [ ] Add role-based access, audit controls, and deployment hardening before real organizational use.
- [ ] Explore workflow integration and user training with relevant CIL subsidiary and CMPDI stakeholders.

## Contributing

Issues and pull requests are welcome. Include the affected workflow, reproduction steps, expected behavior, and (when relevant) a small sanitized sample file. Never include confidential mine records, credentials, personal data, or unapproved government documents.

## License

See the repository's [LICENSE](LICENSE) file. If no license file is present, all rights are reserved by default and reuse permissions are not granted.
