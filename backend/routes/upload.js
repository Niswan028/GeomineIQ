const express = require('express');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const Document = require('../models/Document');
const { extractText } = require('../middleware/textExtractor');
const { chunkAndEmbed } = require('../middleware/embedder');
const { buildKnowledgeGraph } = require('../middleware/graphBuilder');
const { registerDocument } = require('../middleware/blockchain');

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
    const allowed = ['.pdf', '.png', '.jpg', '.jpeg', '.xlsx', '.docx'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type'));
    }
  }
});

function classifyDocumentType(filename, contentText = '') {
  const text = `${filename} ${contentText}`.toLowerCase();
  if (text.includes('maintenance') || text.includes('work order')) return 'maintenance';
  if (text.includes('safety') || text.includes('hazard')) return 'safety';
  if (text.includes('inspection')) return 'inspection';
  if (text.includes('manual') || text.includes('equipment')) return 'equipment';
  if (text.includes('oisd') || text.includes('factory act') || text.includes('regulation')) return 'regulation';
  return 'general';
}

router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = path.join(uploadsDir, req.file.filename);

    // Step 1 — Hash generation
    let hash = '';
    try {
      const fileBuffer = fs.readFileSync(filePath);
      hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    } catch (err) {
      console.error('Hash generation failed:', err.message);
    }

    const documentType = classifyDocumentType(req.file.originalname);

    // Step 2 — Database save
    let savedDocument;
    try {
      const document = new Document({
        filename: req.file.filename,
        originalName: req.file.originalname,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
        fileUrl: `/uploads/${req.file.filename}`,
        hash,
        documentType,
        status: 'uploaded'
      });
      savedDocument = await document.save();
    } catch (err) {
      console.error('Database save failed:', err.message);
      return res.status(500).json({ error: 'Database save failed: ' + err.message, stack: err.stack });
    }

    // Step 3 — Text extraction
    let extractedText = '';
    try {
      extractedText = await extractText(filePath, req.file.mimetype);
    } catch (err) {
      console.error('Text extraction failed:', err.message);
    }

    let updatedDocument;
    try {
      updatedDocument = await Document.findByIdAndUpdate(
        savedDocument._id,
        { extractedText: extractedText || '', status: 'extracted' },
        { new: true }
      );
    } catch (err) {
      console.error('Database update failed:', err.message);
      updatedDocument = savedDocument;
    }

    const hasGemini = process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'your_gemini_api_key';

    // Steps 4 & 5 — Embedding + Knowledge graph (background, non-blocking)
    process.nextTick(async () => {
      if (!hasGemini) {
        console.log('Skipping embedding and graph: GEMINI_API_KEY not configured');
        return;
      }

      // Step 4 — Embedding
      try {
        const count = await chunkAndEmbed(updatedDocument._id, extractedText || '');
        console.log(`Embedded ${count} chunks for document ${updatedDocument._id}`);
      } catch (err) {
        console.error('Embedding failed:', err.message);
      }

      // Step 5 — Knowledge graph
      try {
        const graphStats = await buildKnowledgeGraph(updatedDocument._id, extractedText || '', updatedDocument.documentType);
        console.log(`Knowledge graph built for document ${updatedDocument._id}:`, graphStats);
      } catch (err) {
        console.error('Knowledge graph failed:', err.message);
      }

      // Step 6 — Blockchain (optional)
      try {
        const txHash = await registerDocument(updatedDocument.hash, updatedDocument.originalName);
        if (txHash) {
          await Document.findByIdAndUpdate(updatedDocument._id, { blockchainTx: txHash, status: 'verified' });
          console.log(`Document ${updatedDocument._id} registered on blockchain`);
        }
      } catch (err) {
        console.error('Blockchain registration failed:', err.message);
      }
    });

    res.status(201).json(updatedDocument);
  } catch (error) {
    console.error('Upload error:', error.message);
    res.status(500).json({ error: error.message, stack: error.stack });
  }
});

router.get('/documents', async (req, res) => {
  try {
    const documents = await Document.find().sort({ uploadDate: -1 });
    res.json(documents);
  } catch (error) {
    console.error('Get documents error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
