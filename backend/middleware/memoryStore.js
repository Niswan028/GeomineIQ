// Shared in-memory vector cache for high availability and offline execution
const inMemoryChunks = [];
const inMemoryDocuments = [];

function registerInMemoryChunk(chunk) {
  inMemoryChunks.push({
    ...chunk,
    _id: chunk._id || 'mem_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7)
  });
}

function clearInMemoryStore() {
  inMemoryChunks.length = 0;
  inMemoryDocuments.length = 0;
}

function getInMemoryChunks() {
  return inMemoryChunks;
}

function registerInMemoryDocument(doc) {
  inMemoryDocuments.push(doc);
}

function getInMemoryDocuments() {
  return inMemoryDocuments;
}

module.exports = {
  registerInMemoryChunk,
  clearInMemoryStore,
  getInMemoryChunks,
  registerInMemoryDocument,
  getInMemoryDocuments
};
