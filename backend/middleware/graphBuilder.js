const Groq = require('groq-sdk');
const Entity = require('../models/Entity');
const Relationship = require('../models/Relationship');
const Document = require('../models/Document');

async function buildKnowledgeGraph(documentId, extractedText, documentType) {
  if (!extractedText || !extractedText.trim()) {
    await Document.findByIdAndUpdate(documentId, { status: 'processed' });
    return { entitiesCreated: 0, relationshipsCreated: 0 };
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === 'your_groq_api_key') {
    await Document.findByIdAndUpdate(documentId, { status: 'processed' });
    return { entitiesCreated: 0, relationshipsCreated: 0 };
  }

  const prompt = `
Analyze this industrial document and extract all entities and relationships.

Return ONLY a valid JSON object in this exact format, no extra text:
{
  "entities": [
    { "name": "entity name", "type": "equipment|chemical|regulation|procedure|personnel" }
  ],
  "relationships": [
    { "from": "entity name", "to": "entity name", "type": "relationship description" }
  ]
}

Document type: ${documentType}
Document text: ${extractedText.substring(0, 3000)}
`;

  try {
    const groq = new Groq({ apiKey });
    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1024
    });
    const responseText = completion.choices[0]?.message?.content || '';

    let parsed;
    try {
      parsed = JSON.parse(responseText);
    } catch (err) {
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0]);
      } else {
        parsed = { entities: [], relationships: [] };
      }
    }

    const entities = Array.isArray(parsed.entities) ? parsed.entities : [];
    const relationships = Array.isArray(parsed.relationships) ? parsed.relationships : [];

    let entitiesCreated = 0;
    let relationshipsCreated = 0;

    for (const item of entities) {
      if (!item?.name) continue;

      const existing = await Entity.findOne({ name: { $regex: new RegExp(`^${item.name}$`, 'i') } });
      if (existing) {
        existing.occurrences = (existing.occurrences || 0) + 1;
        await existing.save();
      } else {
        await Entity.create({
          name: item.name,
          type: item.type || 'procedure',
          documentId,
          occurrences: 1
        });
        entitiesCreated += 1;
      }
    }

    for (const rel of relationships) {
      if (!rel?.from || !rel?.to) continue;

      const fromEntity = await Entity.findOne({ name: { $regex: new RegExp(`^${rel.from}$`, 'i') } });
      const toEntity = await Entity.findOne({ name: { $regex: new RegExp(`^${rel.to}$`, 'i') } });

      if (fromEntity && toEntity) {
        await Relationship.create({
          fromEntity: fromEntity._id,
          toEntity: toEntity._id,
          relationshipType: rel.type || 'related to'
        });
        relationshipsCreated += 1;
      }
    }

    await Document.findByIdAndUpdate(documentId, { status: 'processed' });
    return { entitiesCreated, relationshipsCreated };
  } catch (error) {
    console.error('Knowledge graph build failed:', error.message);
    await Document.findByIdAndUpdate(documentId, { status: 'processed' });
    return { entitiesCreated: 0, relationshipsCreated: 0 };
  }
}

module.exports = { buildKnowledgeGraph };
