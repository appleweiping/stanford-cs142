/**
 * Shared helpers for tests: spin up an in-memory MongoDB (no external service
 * required) and connect mongoose to it. Kept outside __tests__ so Jest does
 * not treat it as a test file.
 */
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

async function connectMemory() {
  const mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  return mongod;
}

async function disconnectMemory(mongod) {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
  if (mongod) await mongod.stop();
}

module.exports = { connectMemory, disconnectMemory };
