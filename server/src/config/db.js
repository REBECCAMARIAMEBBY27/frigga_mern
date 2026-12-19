const mongoose = require('mongoose');

// Opens the MongoDB connection. The caller decides what to do if it fails.
async function connectDB(uri) {
  if (!uri) throw new Error('MONGODB_URI is missing. Copy .env.example to .env and fill it in.');
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

module.exports = connectDB;
