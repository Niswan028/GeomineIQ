# GeoMineIQ — 3-Minute High-Impact Demo Script (SIH Golden Standard)
**SIH Problem Statement 26171 | Ministry of Coal / CMPDI**  
**Total Target Runtime:** 2 minutes 45 seconds – 3 minutes  
**Total Word Count:** ~340 words (~125 wpm)

---

### [0:00 – 0:15] 1. The Hook & The Problem (15 sec)
* **Screen**: `http://localhost:5173/` (Landing) $\rightarrow$ Click **"Launch Platform"**
* **Action**: Quick scroll over hero, click Launch.

> **Voiceover:**  
> *"Every month, Coal India and CMPDI process thousands of degraded geological scans and multi-subsidiary spreadsheets. Valuable data remains trapped in legacy archives, leading to delayed reporting and compilation errors. To solve SIH Problem Statement 26171, we built **GeoMineIQ**."*

---

### [0:15 – 0:45] 2. Dual-Mode OCR Ingestion (30 sec)
* **Screen**: `http://localhost:5173/upload`
* **Action**: Drag & drop `CMPDI_Borehole_BH204_Degraded_Scan.pdf`. Click **"Upload & Process"**. Point to the 250 DPI rasterization progress and verified badge.

> **Voiceover:**  
> *"It starts with real degraded scans. When we upload this archival borehole log, GeoMineIQ detects zero digital text, automatically rasterizes it at 250 DPI with PyMuPDF, applies domain-tuned Tesseract OCR, and stamps it with an SHA-256 seal. Bad scan quality no longer means lost data."*

---

### [0:45 – 1:20] 3. Automated Report & Traceability (35 sec)
* **Screen**: `http://localhost:5173/reports`
* **Action**: Show KPI cards, scroll to Subsidiary Table, **click the ECL Deficit row**. Show the Source Citation Drawer sliding open with the Page 2 excerpt.

> **Voiceover:**  
> *"From raw scans, the system generates a standardized Ministry report automatically. Notice national KPIs and subsidiary targets.  
> But here is our core innovation: **100% source traceability**. Click any figure—like ECL's 15.10 million tonne deficit—and our Source Drawer immediately reveals the exact archive page, verbatim text, and cryptographic seal. Every figure is audit-ready."*

---

### [1:20 – 1:55] 4. Grounded Bilingual Copilot (35 sec)
* **Screen**: `http://localhost:5173/chat`
* **Action**: Click the suggested chip: *"What was SECL's raw coal production...?"*. Point to streaming answer, confidence badge, and the mic icon.

> **Voiceover:**  
> *"Instead of reading 80-page circulars, officials can converse directly with the repository in English or Hindi. I'll click this query on SECL. Behind the scenes, hybrid retrieval combines 384-dimensional dense vectors with BM25 keyword boosting. The response streams instantly, quotes the exact figure, and links to its source with zero hallucination."*

---

### [1:55 – 2:25] 5. Topic Cloud & 2D Borehole Modeling (30 sec)
* **Screen**: `http://localhost:5173/topics` (10s) $\rightarrow$ `http://localhost:5173/graph` *(Stratigraphy tab)* (20s)
* **Action**: Hover over word cloud terms, switch to Stratigraphy tab, hover down Seams XVIII to XIV.

> **Voiceover:**  
> *"Our c-TF-IDF topic model extracts clean mining entities with zero OCR noise.  
> And in exploration, GeoMineIQ translates tabular core logs from Borehole BH-204 into an interactive 2D stratigraphic column—visualizing Barakar seams from 112 to 174 metres and proving 14.85 million tonnes of reserves automatically."*

---

### [2:25 – 2:45] 6. Knowledge Graph & Closing Impact (20 sec)
* **Screen**: `http://localhost:5173/graph` *(Knowledge Graph)* $\rightarrow$ `/dashboard`
* **Action**: Show connected nodes (SECL $\rightarrow$ Gevra $\rightarrow$ Dragline DL-204), pan back to dashboard.

> **Voiceover:**  
> *"Our knowledge graph connects subsidiaries, mines, and equipment health in real-time, secured by a tamper-proof blockchain audit ledger.  
> GeoMineIQ delivers faster reporting, complete traceability, and data sovereignty for India's coal sector. Thank you."*
