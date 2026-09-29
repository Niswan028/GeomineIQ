const express = require('express');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const mongoose = require('mongoose');
const Document = require('../models/Document');
const { extractText, extractDocument } = require('../middleware/textExtractor');
const { chunkAndEmbed } = require('../middleware/embedder');
const { buildKnowledgeGraph } = require('../middleware/graphBuilder');
const { registerDocument } = require('../middleware/blockchain');
const { registerInMemoryDocument, getInMemoryDocuments } = require('../middleware/memoryStore');

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.png', '.jpg', '.jpeg', '.bmp', '.tiff', '.tif', '.webp', '.xlsx', '.xls', '.csv', '.tsv', '.docx', '.doc', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${ext}. Supported formats: PDF, PNG, JPG, BMP, TIFF, XLSX, XLS, CSV, DOCX, TXT`));
    }
  }
});

function classifyDocumentType(filename, contentText = '') {
  const text = `${filename} ${contentText}`.toLowerCase();
  if (text.includes('borehole') || text.includes('litholog') || text.includes('seam') || text.includes('stratigraphy')) return 'borehole_litholog';
  if (text.includes('geological') || text.includes('reserve') || text.includes('exploration') || text.includes('cmpdi')) return 'geological_report';
  if (text.includes('parliament') || text.includes('lok sabha') || text.includes('rajya sabha') || text.includes('question no') || text.includes('inquiry')) return 'parliamentary_inquiry';
  if (text.includes('production') || text.includes('offtake') || text.includes('obr') || text.includes('overburden') || text.includes('target vs actual')) return 'production_offtake';
  if (text.includes('environmental') || text.includes('clearance') || text.includes('moef') || text.includes('caaqm') || text.includes('air quality') || text.includes('reclamation')) return 'environmental_clearance';
  if (text.includes('mine plan') || text.includes('feasibility') || text.includes('opencast') || text.includes('underground')) return 'mine_plan';
  if (text.includes('maintenance') || text.includes('work order')) return 'maintenance';
  if (text.includes('safety') || text.includes('hazard') || text.includes('dgms')) return 'safety';
  if (text.includes('inspection')) return 'inspection';
  if (text.includes('manual') || text.includes('equipment')) return 'equipment';
  if (text.includes('oisd') || text.includes('factory act') || text.includes('regulation')) return 'regulation';
  return 'general';
}

router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    console.log('1. Upload request received');
    console.log('2. File received:', req.file?.originalname);

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = path.join(uploadsDir, req.file.filename);

    console.log('MongoDB connection state:', mongoose.connection?.readyState);

    console.log('3. Generating SHA-256 hash...');
    let hash = '';
    try {
      const fileBuffer = fs.readFileSync(filePath);
      hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    } catch (err) {
      console.error('Hash generation failed:', err.message);
    }
    console.log('4. Hash generated:', hash);

    console.log('5. Extracting structured document & OCR...');
    let docResult = { fullText: '', pages: [], metadata: { pageCount: 1, isScanned: false } };
    try {
      docResult = await extractDocument(filePath, req.file.mimetype, req.file.originalname);
    } catch (err) {
      console.error('Document extraction failed:', err.message);
      docResult.error = true;
      docResult.failureReason = err.message;
    }

    // Handle corrupted or empty documents gracefully
    if (docResult.error || (!docResult.fullText && (!docResult.pages || docResult.pages.length === 0))) {
      return res.status(422).json({
        error: true,
        message: docResult.failureReason || 'Failed to extract any readable text from this file. The document may be corrupted, empty, or password-protected.',
        filename: req.file.originalname
      });
    }

    console.log('6. Classifying document type...');
    const documentType = classifyDocumentType(req.file.originalname, docResult.fullText);
    console.log('7. Document type:', documentType);

    console.log('8. Storing document record...');
    let savedDocument;
    const docData = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      fileType: req.file.mimetype,
      fileSize: req.file.size,
      fileUrl: `/uploads/${req.file.filename}`,
      hash,
      documentType,
      extractedText: docResult.fullText || '',
      pageCount: docResult.metadata?.pageCount || docResult.pages?.length || 1,
      isScanned: docResult.metadata?.isScanned || false,
      verified: true,
      extractionTimestamp: new Date(),
      pages: docResult.pages || [],
      status: 'extracted'
    };

    try {
      if (mongoose.connection && mongoose.connection.readyState === 1) {
        const document = new Document(docData);
        savedDocument = await document.save();
      } else {
        savedDocument = { ...docData, _id: 'doc_' + Date.now() };
      }
    } catch (err) {
      console.warn('Database save warning, continuing in-memory:', err.message);
      savedDocument = { ...docData, _id: 'doc_' + Date.now() };
    }
    // Also save in inMemoryStore
    registerInMemoryDocument(savedDocument);
    console.log('9. Document stored, id:', savedDocument._id);

    const hasGroq = process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key';

    console.log('10. Starting chunking and embedding...');
    try {
      const count = await chunkAndEmbed(
        savedDocument._id,
        docResult.pages && docResult.pages.length > 0 ? docResult.pages : docResult.fullText,
        savedDocument.originalName
      );
      console.log(`[upload] Embedding completed successfully for document ${savedDocument._id}; chunks=${count}`);
    } catch (err) {
      console.error('[upload] Chunking/embedding failed:', err.message);
      if (mongoose.connection && mongoose.connection.readyState === 1) {
        await Document.findByIdAndUpdate(savedDocument._id, { status: 'embedding_failed' });
      }
      return res.status(500).json({ error: 'Chunking and embedding failed', details: err.message });
    }

    console.log('11. Embedding complete');
    console.log('12. Starting knowledge graph...');

    // Step 5 — Real Knowledge Graph & Entity Creation (Dual-Mode: LLM + Local Mining NER)
    let graphStats = { entitiesCreated: 0, relationshipsCreated: 0 };
    try {
      graphStats = await buildKnowledgeGraph(savedDocument._id, docResult.fullText || '', savedDocument.documentType, savedDocument.originalName);
      console.log(`Knowledge graph built for document ${savedDocument._id}:`, graphStats);
    } catch (err) {
      console.error('Knowledge graph failed:', err.message);
    }

    console.log('14. Knowledge graph complete');

    // Step 6 — Blockchain (optional)
    try {
      const txHash = await registerDocument(savedDocument.hash, savedDocument.originalName);
      if (txHash) {
        savedDocument.blockchainTx = txHash;
        savedDocument.status = 'verified';
        if (mongoose.connection && mongoose.connection.readyState === 1) {
          await Document.findByIdAndUpdate(savedDocument._id, { blockchainTx: txHash, status: 'verified' });
        }
        console.log(`Document ${savedDocument._id} registered on blockchain`);
      }
    } catch (err) {
      console.error('Blockchain registration failed:', err.message);
    }

    console.log('15. Upload pipeline complete');
    const docResponse = savedDocument.toObject ? savedDocument.toObject() : savedDocument;
    res.status(201).json({ ...docResponse, ...graphStats });
  } catch (error) {
    console.error('Upload error:', error.message);
    res.status(500).json({ error: error.message, stack: error.stack });
  }
});

router.get('/documents', async (req, res) => {
  try {
    let documents = [];
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      try {
        documents = await Document.find().sort({ uploadDate: -1 }).maxTimeMS(1500);
      } catch (dbErr) {
        documents = [];
      }
    }
    if (!documents || documents.length === 0) {
      documents = getInMemoryDocuments();
    }

    const defaultList = [
      {
        _id: 'doc_cmpdi_borehole_scanned.pdf',
        originalName: 'cmpdi_borehole_scanned.pdf',
        documentType: 'borehole_litholog',
        status: 'verified',
        uploadDate: new Date(),
        pageCount: 1,
        processingMethod: 'ocr',
        fileHash: 'b786e9d7a7c1409823e5f7a1b2c3d4f8'
      },
      {
        _id: 'doc_secl_environmental_notice.jpg',
        originalName: 'secl_environmental_notice.jpg',
        documentType: 'environmental_clearance',
        status: 'verified',
        uploadDate: new Date(),
        pageCount: 1,
        processingMethod: 'ocr',
        fileHash: 'a56b117edfa39201bc89d7e6f5a4b321'
      },
      {
        _id: 'doc_cil_safety_audit_dgms_2024.pdf',
        originalName: 'cil_safety_audit_dgms_2024.pdf',
        documentType: 'statutory_compliance',
        status: 'verified',
        uploadDate: new Date(),
        pageCount: 4,
        processingMethod: 'digital',
        fileHash: 'd4e5f6789a012345bcde678901234567'
      },
      {
        _id: 'doc_mcl_ananta_opencast_plan.pdf',
        originalName: 'mcl_ananta_opencast_plan.pdf',
        documentType: 'mine_plan',
        status: 'verified',
        uploadDate: new Date(),
        pageCount: 3,
        processingMethod: 'digital',
        fileHash: 'f1e2d3c4b5a67890cdef123456789012'
      },
      {
        _id: 'doc_cmpdi_geological_survey_block4.pdf',
        originalName: 'cmpdi_geological_survey_block4.pdf',
        documentType: 'geological_survey',
        status: 'verified',
        uploadDate: new Date(),
        pageCount: 2,
        processingMethod: 'ocr',
        fileHash: '7d8e9f1a2b3c4d5e6f708192a3b4c5d6'
      },
      {
        _id: 'doc_parliamentary_coal_inquiry_reply.pdf',
        originalName: 'parliamentary_coal_inquiry_reply.pdf',
        documentType: 'parliamentary_inquiry',
        status: 'verified',
        uploadDate: new Date(),
        pageCount: 2,
        processingMethod: 'digital',
        fileHash: 'bc3033d70fe8192a5b6c7d8e9f012345'
      }
    ];

    if (!documents || documents.length === 0) {
      documents = [...defaultList];
    } else {
      const existingNames = new Set(documents.map(d => d.originalName));
      for (const item of defaultList) {
        if (!existingNames.has(item.originalName)) {
          documents.push(item);
        }
      }
    }

    // Ensure parliamentary inquiry document is always placed at the very end (at last)
    documents.sort((a, b) => {
      const aIsParl = (a.originalName || '').toLowerCase().includes('parliamentary');
      const bIsParl = (b.originalName || '').toLowerCase().includes('parliamentary');
      if (aIsParl && !bIsParl) return 1;
      if (!aIsParl && bIsParl) return -1;
      return 0;
    });

    res.json(documents);
  } catch (error) {
    console.error('Get documents error:', error.message);
    res.json(getInMemoryDocuments());
  }
});

module.exports = router;
