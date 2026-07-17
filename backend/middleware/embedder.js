const { pipeline } = require('@xenova/transformers');
const Chunk = require('../models/Chunk');
const Document = require('../models/Document');

let embedder = null;

async function getEmbedder() {
  if (!embedder) {
    embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  }
  return embedder;
}

function splitTextIntoChunks(text, targetTokens = 800, overlapTokens = 120) {
  if (!text || !text.trim()) return [];

  const words = text.trim().split(/\s+/);
  if (words.length <= targetTokens) {
    return [text.trim()];
  }

  const chunks = [];
  let start = 0;
  while (start < words.length) {
    const end = Math.min(words.length, start + targetTokens);
    const chunkWords = words.slice(start, end);
    if (chunkWords.length === 0) break;
    chunks.push(chunkWords.join(' '));
    if (end >= words.length) break;
    start = Math.max(start + targetTokens - overlapTokens, start + 1);
  }
  return chunks;
}

async function generateEmbedding(text) {
  try {
    const model = await getEmbedder();
    const output = await model(text, { pooling: 'mean', normalize: true });
    const embedding = output?.data && typeof output.data.length === 'number'
      ? Array.from(output.data)
      : [];
    if (!Array.isArray(embedding) || embedding.length === 0) {
      throw new Error('Local embedding returned an empty array');
    }
    return embedding;
  } catch (err) {
    console.error('[embedder] Local embedding failed:', err.message);
    throw new Error(`Local embedding failed: ${err.message}`);
  }
}

async function chunkAndEmbed(documentId, extractedText) {
  console.log('[embedder] Starting chunking and embedding for document:', documentId);
  if (!extractedText || !extractedText.trim()) {
    console.error('[embedder] No extracted text provided for document:', documentId);
    await Document.findByIdAndUpdate(documentId, { status: 'embedded' });
    return 0;
  }

  const chunks = splitTextIntoChunks(extractedText);
  console.log('[embedder] Split text into', chunks.length, 'chunks');

  if (chunks.length === 0) {
    await Document.findByIdAndUpdate(documentId, { status: 'embedded' });
    return 0;
  }

  for (let index = 0; index < chunks.length; index += 1) {
    const chunkText = chunks[index];
    console.log(`[embedder] Embedding chunk ${index + 1} of ${chunks.length}`);
    const embedding = await generateEmbedding(chunkText);
    console.log(`[embedder] Embedding generated, length: ${embedding.length}`);

    await Chunk.create({
      documentId,
      chunkText,
      embedding,
      chunkIndex: index
    });
    console.log(`[embedder] Saved chunk ${index + 1} to MongoDB`);
  }

  await Document.findByIdAndUpdate(documentId, { status: 'embedded' });
  console.log('[embedder] All chunks embedded successfully');
  return chunks.length;
}

module.exports = { chunkAndEmbed };
