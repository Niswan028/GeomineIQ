const express = require('express');
const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const mongoose = require('mongoose');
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
    console.log('1. Upload request received');
    console.log('2. File received:', req.file?.originalname);

    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = path.join(uploadsDir, req.file.filename);

    console.log('MongoDB connection state:', mongoose.connection.readyState);
    // 0=disconnected, 1=connected, 2=connecting, 3=disconnecting

    console.log('3. Generating hash...');
    let hash = '';
    try {
      const fileBuffer = fs.readFileSync(filePath);
      hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    } catch (err) {
      console.error('Hash generation failed:', err.message);
    }
    console.log('4. Hash generated:', hash);

    console.log('5. Classifying document type...');
    const documentType = classifyDocumentType(req.file.originalname);
    console.log('6. Document type:', documentType);

    console.log('7. Saving to MongoDB...');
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
    console.log('8. Saved to MongoDB, id:', savedDocument._id);

    console.log('9. Starting text extraction...');
    let extractedText = '';
    try {
      extractedText = await extractText(filePath, req.file.mimetype);
    } catch (err) {
      console.error('Text extraction failed:', err.message);
    }
    console.log('10. Text extracted, length:', extractedText?.length);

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

    const hasGroq = process.env.GROQ_API_KEY && process.env.GROQ_API_KEY !== 'your_groq_api_key';

    console.log('11. Starting chunking and embedding...');
    try {
      const count = await chunkAndEmbed(updatedDocument._id, extractedText || '');
      console.log(`[upload] Embedding completed successfully for document ${updatedDocument._id}; chunks=${count}`);
    } catch (err) {
      console.error('[upload] Chunking/embedding failed:', err.message);
      await Document.findByIdAndUpdate(savedDocument._id, { status: 'embedding_failed' });
      return res.status(500).json({ error: 'Chunking and embedding failed', details: err.message });
    }

    console.log('12. Embedding complete');
    console.log('13. Starting knowledge graph...');

    // Step 5 — Knowledge graph
    if (hasGroq) {
      try {
        const graphStats = await buildKnowledgeGraph(updatedDocument._id, extractedText || '', updatedDocument.documentType);
        console.log(`Knowledge graph built for document ${updatedDocument._id}:`, graphStats);
      } catch (err) {
        console.error('Knowledge graph failed:', err.message);
      }
    } else {
      console.log('Skipping knowledge graph: GROQ_API_KEY not configured');
    }

    console.log('14. Knowledge graph complete');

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

    console.log('15. Upload pipeline complete');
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
