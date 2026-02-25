// =============================================
//  config/database.js  – MongoDB Connection
// =============================================

const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/grocyfy_lanka';

  const options = {
    // Auto-index only in development
    autoIndex: process.env.NODE_ENV !== 'production',
    // Connection pool
    maxPoolSize: 10,
    minPoolSize: 2,
    // Timeouts
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 10000,
    // Heartbeat
    heartbeatFrequencyMS: 10000,
  };

  try {
    const conn = await mongoose.connect(uri, options);

    logger.info(`✅ MongoDB Connected: ${conn.connection.host}`);
    logger.info(`📦 Database: ${conn.connection.name}`);

    // Connection events
    mongoose.connection.on('error', (err) => {
      logger.error(`MongoDB error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected – attempting reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      logger.info('MongoDB reconnected successfully');
    });

    // Graceful shutdown
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      logger.info('MongoDB connection closed (app terminated)');
      process.exit(0);
    });

  } catch (error) {
    logger.error(`❌ MongoDB connection failed: ${error.message}`);
    logger.error('Make sure MongoDB is running or check your MONGODB_URI');
    process.exit(1);
  }
};

module.exports = connectDB;
