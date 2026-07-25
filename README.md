# PlantIQ — Industrial Knowledge & Safety Intelligence Platform

> **"The right procedure, at the right time, before the wrong thing happens."**

plantiqeconomic.netlify.app
---

## The Problem

In January 2025, eight workers died at Visakhapatnam Steel Plant when entrapped gases triggered a sudden explosion in the coke oven battery. The facility had functioning gas detectors, permit-to-work controls, and SCADA systems. Warning signals existed — but no intelligence layer connected those readings to operational decisions in time.

This pattern repeats across Indian heavy industry:

- **6,500+ fatal workplace accidents** recorded in FY2023 (DGFASLI)
- **35% of working hours** spent searching for information (McKinsey 2024)
- **7–12 disconnected document systems** per large plant (NASSCOM-EY)
- **25% of experienced engineers** retiring in the next decade — taking decades of knowledge with them

The problem is not the absence of technology. It is the absence of a unified intelligence layer.

---

## The Solution

PlantIQ is an AI-powered Industrial Knowledge Intelligence platform that:

- **Ingests** any industrial document — PDFs, DOCX, XLSX, scanned images, P&IDs
- **Extracts** entities, relationships, and knowledge automatically
- **Answers** natural language queries with source citations in seconds
- **Detects** compliance gaps against OISD/Factory Act standards
- **Warns** about historical incident patterns before they repeat
- **Verifies** document authenticity on blockchain

---

## Live Demo

🌐 **Frontend:** [plantiqeconomic.netlify.app](https://plantiqeconomic.netlify.app)  
⚙️ **Backend API:** [plantiq-1.onrender.com](https://plantiq-1.onrender.com)

### Demo Credentials
No login required — open access for evaluation.

---

## Key Features

### 🧠 RAG-Powered Knowledge Engine
Upload any industrial document and ask questions in plain English. PlantIQ retrieves the most relevant chunks using cosine similarity over Hugging Face embeddings and generates cited answers using Groq's LLaMA 3.1.

```
Q: What are the safety requirements for confined space entry?
A: According to OSHA 3071, confined space entry requires... [Source: OSHA3071.pdf, Page 14]
```

### 🕸️ Knowledge Graph
Automatically extracts entities (equipment tags, chemicals, regulations, personnel) and maps relationships between them. Visualized as an interactive node graph using ReactFlow.

```
Pump P-101 → governed by → OISD-STD-116
Pump P-101 → requires → Confined Space Entry Procedure
Confined Space Entry → regulated by → Factory Act Section 36
```

### ⚠️ Incident Intelligence
Ingests DGFASLI accident reports and OISD incident bulletins. During every chat query, automatically cross-references similar historical incidents and surfaces warnings.

```
⚠️ WARNING: 3 similar incidents recorded at Indian refineries 2019-2022
when this procedure was skipped.
```

### 📋 Compliance Gap Detection
Upload any maintenance procedure. PlantIQ compares it against OISD standards and Factory Act requirements and generates a detailed gap report with severity ratings and fix suggestions.

### 🔗 Blockchain Audit Trail
Every document ingested gets SHA-256 hashed and recorded on Polygon Amoy testnet via a Solidity smart contract. Tamper-proof, verifiable on PolygonScan.

### 🎙️ Voice Input — Hindi & Kannada
Field technicians can speak queries in Hindi or Kannada using the Web Speech API. The system responds in the selected language.

### 📱 PWA — Works Offline
Installable as a Progressive Web App. Critical documents cached locally for field access without internet.

### 🚨 Proactive Risk Alerts
Background job runs hourly. Scans all maintenance records for dangerous patterns — same equipment flagged repeatedly, overdue inspections, critical keywords — and raises alerts automatically without waiting for a user query.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend (Vite)                  │
│  Upload │ Chat │ Graph │ Compliance │ Alerts │ Blockchain │
└─────────────────────┬───────────────────────────────────┘
                      │ HTTPS (Axios)
┌─────────────────────▼───────────────────────────────────┐
│                  Node.js + Express API                    │
│                                                           │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐  │
│  │   Document   │  │  RAG Engine  │  │  Risk Detector │  │
│  │   Pipeline   │  │              │  │  (Cron Job)    │  │
│  │              │  │  HF Embed    │  │                │  │
│  │  OCR → Text  │  │  + Cosine    │  │  Pattern       │  │
│  │  → Chunk →   │  │  Similarity  │  │  Detection     │  │
│  │  Embed →     │  │  + Groq LLM  │  │                │  │
│  │  Graph Build │  │              │  │                │  │
│  └──────┬───────┘  └──────┬───────┘  └───────────────┘  │
│         │                  │                              │
│  ┌──────▼──────────────────▼──────────────────────────┐  │
│  │                    MongoDB Atlas                     │  │
│  │  documents │ chunks │ entities │ relationships      │  │
│  │  incidents │ alerts │ queries  │ compliance_gaps    │  │
│  └────────────────────────────────────────────────────┘  │
│                                                           │
│  ┌─────────────────────────────────────────────────────┐ │
│  │              Polygon Amoy Testnet                    │ │
│  │         DocumentRegistry Smart Contract              │ │
│  │    SHA-256 Hash → On-chain → PolygonScan verify     │ │
│  └─────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB Atlas |
| Vector Search | Cosine similarity over stored embeddings |
| Embeddings | Hugging Face `sentence-transformers/all-MiniLM-L6-v2` |
| LLM | Groq — LLaMA 3.1 8B Instant |
| OCR | Tesseract.js |
| Document Parsing | pdf-parse, mammoth, xlsx |
| Knowledge Graph | ReactFlow |
| Blockchain | Solidity + Ethers.js + Polygon Amoy |
| Voice Input | Web Speech API |
| PWA | Vite PWA Plugin + Workbox |
| Frontend Hosting | Netlify |
| Backend Hosting | Render |

---

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Groq API key (free at console.groq.com)
- Hugging Face API key (free at huggingface.co)

### Installation

```bash
# Clone the repository
git clone https://github.com/Niswan028/PlantIq.git
cd PlantIq

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Environment Variables

Create `backend/.env`:
```env
MONGODB_URI=your_mongodb_connection_string
GROQ_API_KEY=your_groq_api_key
HF_API_KEY=your_hugging_face_api_key
PORT=5000
CONTRACT_ADDRESS=your_polygon_contract_address
PRIVATE_KEY=your_wallet_private_key
```

Create `frontend/.env.development`:
```env
VITE_API_URL=http://localhost:5000/api
```

### Run Locally

```bash
# Terminal 1 — Start backend
cd backend
node server.js

# Terminal 2 — Start frontend
cd frontend
npm run dev
```

Open `http://localhost:5173`

---

## Data Sources Used

| Source | Type | Purpose |
|---|---|---|
| OSHA Publications | PDF | Safety procedures and hazard analysis |
| DGFASLI Reports | PDF | Indian industrial accident records |
| OISD Standards | PDF | Oil industry safety standards |
| Factory Act 1948 | PDF | Regulatory compliance baseline |
| ILO Safety Guides | PDF | International safety standards |

---

## Smart Contract

**Network:** Polygon Amoy Testnet  
**Contract:** `DocumentRegistry.sol`

```solidity
function registerDocument(string memory hash, string memory filename) public
function verifyDocument(string memory hash) public view returns (bool)
function getDocument(string memory hash) public view returns (string, string, uint256)
```

Every uploaded document is hashed (SHA-256) and registered on-chain. Verifiable at [amoy.polygonscan.com](https://amoy.polygonscan.com).

---

## Project Structure

```
PlantIq/
├── backend/
│   ├── models/          # Mongoose schemas
│   │   ├── Document.js
│   │   ├── Chunk.js
│   │   ├── Entity.js
│   │   ├── Relationship.js
│   │   ├── Incident.js
│   │   ├── Alert.js
│   │   └── Query.js
│   ├── routes/          # API endpoints
│   │   ├── upload.js
│   │   ├── chat.js
│   │   ├── graph.js
│   │   ├── compliance.js
│   │   ├── incidents.js
│   │   ├── alerts.js
│   │   ├── dashboard.js
│   │   └── blockchain.js
│   ├── middleware/      # Processing pipeline
│   │   ├── textExtractor.js
│   │   ├── embedder.js
│   │   ├── graphBuilder.js
│   │   ├── blockchain.js
│   │   └── riskDetector.js
│   ├── contracts/
│   │   └── DocumentRegistry.sol
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Upload.jsx
│   │   │   ├── Chat.jsx
│   │   │   ├── KnowledgeGraph.jsx
│   │   │   ├── EquipmentProfile.jsx
│   │   │   ├── ComplianceChecker.jsx
│   │   │   ├── IncidentIntelligence.jsx
│   │   │   └── BlockchainAudit.jsx
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Layout.jsx
│   │   │   └── AlertBanner.jsx
│   │   └── api/
│   │       └── client.js
│   └── public/
│       └── _redirects
└── README.md
```

---

## Evaluation Criteria Mapping (ET AI Hackathon 2026)

| Criteria | Weight | How PlantIQ addresses it |
|---|---|---|
| Innovation | 25% | Blockchain document provenance + RAG + Knowledge Graph — novel combination not seen in existing industrial tools |
| Business Impact | 25% | Directly addresses 6,500 annual fatalities, 35% productivity loss, knowledge cliff from retiring engineers |
| Technical Excellence | 20% | Full pipeline: OCR → embedding → vector search → LLM → graph — all working end to end |
| Scalability | 15% | MongoDB Atlas + Render scales horizontally; Polygon blockchain scales globally |
| User Experience | 15% | Mobile PWA, voice input in Hindi/Kannada, WhatsApp-style chat interface |

---

## Built For

**ET AI Hackathon 2026** — Problem Statement 8: AI for Industrial Knowledge Intelligence  
Theme: Industrial Intelligence / Document Management / Knowledge Engineering / Quality

---

## Developer

**Niswan G**  
Integrated M.Tech CSE — SKCET Coimbatore  
[Portfolio](https://nis-wan.netlify.app) · [GitHub](https://github.com/Niswan028) · [LinkedIn](https://www.linkedin.com/in/niswan-g-0554aa290/)

---

*PlantIQ — Built to prevent the next Vizag.*
