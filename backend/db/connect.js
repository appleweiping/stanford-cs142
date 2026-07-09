const mongoose = require('mongoose');

/**
 * Connect mongoose to the given URL (defaults to the MONGODB_URL env var or a
 * local mongod). Returns the mongoose connection.
 */
async function connectDB(url) {
  const uri = url || process.env.MONGODB_URL || 'mongodb://127.0.0.1:27017/cs142project';
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return mongoose.connection;
}

module.exports = { connectDB };
