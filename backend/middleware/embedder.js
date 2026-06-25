const { GoogleGenerativeAI } = require('@google/generative-ai');
const Chunk = require('../models/Chunk');
const Document = require('../models/Document');

async function chunkAndEmbed(documentId, extractedText) {
  if (!extractedText || !extractedText.trim()) {
    await Document.findByIdAndUpdate(documentId, { status: 'embedded' });
    return 0;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key') {
    await Document.findByIdAndUpdate(documentId, { status: 'embedded' });
    return 0;
  }

  const chunkSize = 500;
  const overlap = 50;
  const chunks = [];

  for (let i = 0; i < extractedText.length; i += chunkSize - overlap) {
    const chunkText = extractedText.slice(i, i + chunkSize);
    if (!chunkText.trim()) continue;
    chunks.push(chunkText);
  }

  if (chunks.length === 0) {
    await Document.findByIdAndUpdate(documentId, { status: 'embedded' });
    return 0;
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'text-embedding-004' });

  for (let index = 0; index < chunks.length; index += 1) {
    const chunkText = chunks[index];
    const response = await model.embedContent(chunkText);
    const embedding = response.embedding?.values || [];

    await Chunk.create({
      documentId,
      chunkText,
      embedding,
      chunkIndex: index
    });
  }

  await Document.findByIdAndUpdate(documentId, { status: 'embedded' });
  return chunks.length;
}

module.exports = { chunkAndEmbed };
