// =============================================
//  GROCYFY LANKA – Production Backend Server
// =============================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

// Import database connection
const connectDB = require('./config/database');

// Import routes
const apiRoutes = require('./routes/index');

// Import middleware
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3000;

// ---- CONNECT TO DATABASE ----
connectDB();

// ---- SECURITY MIDDLEWARE ----
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// ---- CORS CONFIG ----
const corsOptions = {
  origin: process.env.FRONTEND_URL || ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};
app.use(cors(corsOptions));

// ---- LOGGING ----
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ---- BODY PARSING ----
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ---- STATIC FILES ----
app.use(express.static(path.join(__dirname, 'public')));

// ---- API ROUTES ----
app.use('/api', apiRoutes);

// ---- ADMIN PANEL ----
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// ---- SERVE FRONTEND (SPA) ----
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ---- ERROR HANDLING ----
app.use(errorHandler);

// ---- START SERVER ----
const server = app.listen(PORT, () => {
  console.log(`
  ====================================
   🛒 GROCYFY LANKA API v1.0.0
   🚀 Running on http://localhost:${PORT}
   🌍 Environment: ${process.env.NODE_ENV || 'development'}
   📦 Database: Connected
  ====================================
  `);
});

// ---- GRACEFUL SHUTDOWN ----
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  server.close(() => {
    console.log('Process terminated');
  });
});

module.exports = app;
