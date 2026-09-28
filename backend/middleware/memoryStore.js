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

function removeInMemoryChunksForDocument(documentId) {
  for (let i = inMemoryChunks.length - 1; i >= 0; i--) {
    if (inMemoryChunks[i].documentId === documentId) {
      inMemoryChunks.splice(i, 1);
    }
  }
}

module.exports = {
  registerInMemoryChunk,
  removeInMemoryChunksForDocument,
  clearInMemoryStore,
  getInMemoryChunks,
  registerInMemoryDocument,
  getInMemoryDocuments
};
