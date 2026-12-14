const dns = require('node:dns');
const mongoose = require('mongoose');

const READY_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

let listenersRegistered = false;

/**
 * Redacts MongoDB connection strings from error messages so credentials are never logged.
 */
function sanitizeDbError(message) {
  if (!message) return 'Unknown database error';
  return message.replace(/mongodb(\+srv)?:\/\/[^\s]+/gi, 'mongodb$1://<redacted>');
}

function getDatabaseStatus() {
  return READY_STATES[mongoose.connection.readyState] || 'unknown';
}

/**
 * Connects Mongoose to MongoDB Atlas using MONGO_URI from environment variables.
 */
async function connectDB() {
  const mongoUri = process.env.MONGO_URI ? process.env.MONGO_URI.trim() : '';

  if (!mongoUri) {
    throw new Error('MONGO_URI is not defined in Server/.env');
  }

  if (!listenersRegistered) {
    mongoose.connection.on('error', (err) => {
      console.error(`MongoDB runtime error: ${sanitizeDbError(err.message)}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected');
    });

    listenersRegistered = true;
  }

  try {
    // Development workaround for Windows/Node c-ares falling back to 127.0.0.1 on SRV lookups
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    throw new Error(`MongoDB connection failed: ${sanitizeDbError(error.message)}`);
  }
}

module.exports = {
  connectDB,
  getDatabaseStatus,
};
