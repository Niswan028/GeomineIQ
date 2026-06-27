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

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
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

    const filePath = path.join(__dirname, '..', 'uploads', req.file.filename);
    const fileBuffer = fs.readFileSync(filePath);
    const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');

    const documentType = classifyDocumentType(req.file.originalname, req.file.originalname);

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

    const savedDocument = await document.save();
    const extractedText = await extractText(filePath, req.file.mimetype);

    const updatedDocument = await Document.findByIdAndUpdate(
      savedDocument._id,
      {
        extractedText: extractedText || '',
        status: 'extracted'
      },
      { new: true }
    );

    process.nextTick(() => {
      chunkAndEmbed(updatedDocument._id, extractedText || '')
        .then((count) => {
          console.log(`Embedded ${count} chunks for document ${updatedDocument._id}`);
          setImmediate(() => {
            buildKnowledgeGraph(updatedDocument._id, extractedText || '', updatedDocument.documentType)
              .then((graphStats) => {
                console.log(`Knowledge graph built for document ${updatedDocument._id}:`, graphStats);
                return registerDocument(updatedDocument.hash, updatedDocument.originalName);
              })
              .then((txHash) => {
                return Document.findByIdAndUpdate(updatedDocument._id, {
                  blockchainTx: txHash,
                  status: 'verified'
                });
              })
              .then(() => console.log(`Document ${updatedDocument._id} registered on blockchain`))
              .catch((err) => console.error('Post-embedding pipeline failed:', err.message));
          });
        })
        .catch((err) => console.error('Embedding failed:', err.message));
    });

    res.status(201).json(updatedDocument);
  } catch (error) {
    console.error('Upload error:', error.message);
    res.status(500).json({ error: error.message });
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
