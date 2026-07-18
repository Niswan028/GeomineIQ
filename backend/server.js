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
  origin: ['http://localhost:5173', 'https://plantiqeconomic.netlify.app'],
  credentials: true
}));
app.use(express.json());

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  console.error('Missing MONGODB_URI in .env');
  process.exit(1);
}

mongoose.model('Document', Document.schema);
mongoose.model('Chunk', Chunk.schema);
mongoose.model('Entity', Entity.schema);
mongoose.model('Relationship', Relationship.schema);
mongoose.model('Incident', Incident.schema);
mongoose.model('Alert', Alert.schema);
mongoose.model('Query', Query.schema);
mongoose.model('ComplianceGap', ComplianceGap.schema);

mongoose.connect(mongoUri)
  .then(() => console.log('MongoDB connected'))
  .catch(err => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });

app.use('/api', uploadRoutes);
app.use('/api', require('./routes/chat'));
app.use('/api', statsRoutes);
app.use('/api', require('./routes/graph'));
app.use('/api', require('./routes/equipment'));
app.use('/api', require('./routes/compliance'));
app.use('/api', require('./routes/incidents'));
app.use('/api', require('./routes/blockchain'));
app.use('/api', require('./routes/dashboard'));
app.use('/api', require('./routes/alerts'));

app.get('/', (req, res) => {
  res.json({ message: 'PlantIQ backend running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  detectRisks().catch(err => console.error('Initial risk detection failed:', err.message));
  setInterval(() => {
    detectRisks().catch(err => console.error('Scheduled risk detection failed:', err.message));
  }, 60 * 60 * 1000);
});