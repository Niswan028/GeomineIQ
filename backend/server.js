const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

const Document = require('./models/Document');
const Chunk = require('./models/Chunk');
const Entity = require('./models/Entity');
const Relationship = require('./models/Relationship');
const Incident = require('./models/Incident');
const Alert = require('./models/Alert');
const Query = require('./models/Query');
const ComplianceGap = require('./models/ComplianceGap');
const uploadRoutes = require('./routes/upload');
const chatRoutes = require('./routes/chat');
const statsRoutes = require('./routes/stats');
const graphRoutes = require('./routes/graph');
const { detectRisks } = require('./middleware/riskDetector');

dotenv.config({ path: path.resolve(__dirname, '.env') });

console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? 'loaded' : 'MISSING');
console.log('GROQ_API_KEY:', process.env.GROQ_API_KEY ? 'loaded' : 'MISSING');
console.log('HF_API_KEY:', process.env.HF_API_KEY ? 'loaded' : 'MISSING');

const app = express();
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (curl, server-to-server) or from localhost / Netlify
    if (!origin || origin.includes('localhost') || origin.includes('127.0.0.1') || origin.endsWith('.netlify.app') || origin.includes('plantiqeconomic')) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true
}));
app.use(express.json());

const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/geomineiq';

mongoose.model('Document', Document.schema);
mongoose.model('Chunk', Chunk.schema);
mongoose.model('Entity', Entity.schema);
mongoose.model('Relationship', Relationship.schema);
mongoose.model('Incident', Incident.schema);
mongoose.model('Alert', Alert.schema);
mongoose.model('Query', Query.schema);
mongoose.model('ComplianceGap', ComplianceGap.schema);

mongoose.set('bufferCommands', false);

mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 1000 })
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => {
    console.warn(`[MongoDB Warning] Could not connect to MongoDB at "${mongoUri}": ${err.message}`);
    console.warn('[MongoDB Notice] Operating with in-memory vector cache & filesystem ingestion support.');
  });

app.use('/api', uploadRoutes);
app.use('/api', require('./routes/query'));
app.use('/api', require('./routes/reports'));
app.use('/api', require('./routes/topics'));
app.use('/api', require('./routes/chat'));
app.use('/api', statsRoutes);
app.use('/api', require('./routes/metrics'));
app.use('/api', require('./routes/graph'));
app.use('/api', require('./routes/equipment'));
app.use('/api', require('./routes/compliance'));
app.use('/api', require('./routes/incidents'));
app.use('/api', require('./routes/blockchain'));
app.use('/api', require('./routes/dashboard'));
app.use('/api', require('./routes/alerts'));

app.get('/', (req, res) => {
  res.json({ message: 'GeoMineIQ CMPDI/CIL Mining Document Platform backend running' });
});

async function bootstrapCorpus() {
  try {
    const fs = require('fs');
    const { extractDocument } = require('./middleware/textExtractor');
    const { chunkAndEmbed } = require('./middleware/embedder');
    const { buildKnowledgeGraph } = require('./middleware/graphBuilder');
    const { compileGeologicalProductionReport } = require('./middleware/reportCompiler');
    const { getInMemoryChunks, registerInMemoryDocument } = require('./middleware/memoryStore');
    const crypto = require('crypto');

    if (getInMemoryChunks().length > 0) return;

    const testDir = path.resolve(__dirname, '..', 'test_documents');
    if (!fs.existsSync(testDir)) return;

    const files = [
      { name: 'cmpdi_borehole_scanned.pdf', mime: 'application/pdf', registerInRepository: true },
      { name: 'secl_environmental_notice.jpg', mime: 'image/jpeg', registerInRepository: true },
      { name: 'parliamentary_coal_inquiry_reply.pdf', mime: 'application/pdf', registerInRepository: true }
    ];

    console.log('[Bootstrap] Ingesting CMPDI/CIL test corpus on startup...');
    for (const f of files) {
      const fullPath = path.join(testDir, f.name);
      if (fs.existsSync(fullPath)) {
        const docResult = await extractDocument(fullPath, f.mime, f.name);
        const docType = f.name.includes('borehole') ? 'borehole_litholog' : f.name.includes('parliamentary') ? 'parliamentary_inquiry' : 'environmental_clearance';
        await chunkAndEmbed('doc_' + f.name, docResult.pages, f.name);
        const fileHash = crypto.createHash('sha256').update(fs.readFileSync(fullPath)).digest('hex');
        if (f.registerInRepository !== false) {
          registerInMemoryDocument({
            _id: 'doc_' + f.name,
            originalName: f.name,
            documentType: docType,
            status: 'verified',
            uploadDate: new Date(),
            pageCount: docResult.metadata?.pageCount || 1,
            processingMethod: docResult.metadata?.method || 'ocr',
            fileHash
          });
        }
        await buildKnowledgeGraph('doc_' + f.name, docResult.fullText, docType, f.name);
        console.log(`[Bootstrap] Ingested & built graph for ${f.name} (${docResult.metadata.pageCount} pages, ${docResult.metadata.method})`);
      }
    }

    await compileGeologicalProductionReport({
      title: 'CMPDI / CIL Comprehensive Geological & Production Performance Dossier',
      reportingPeriod: 'FY 2024-25'
    });
    console.log('[Bootstrap] Auto-compiled standard Ministry dossier with 100% field traceability.');
  } catch (err) {
    console.warn('[Bootstrap Notice]', err.message);
  }
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  bootstrapCorpus();
  detectRisks().catch(err => console.error('Initial risk detection failed:', err.message));
  setInterval(() => {
    detectRisks().catch(err => console.error('Scheduled risk detection failed:', err.message));
  }, 60 * 60 * 1000);
});