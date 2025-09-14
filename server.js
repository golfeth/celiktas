const express = require('express');
const { connectDB, checkDatabaseHealth } = require('./config/database');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

// Set timezone to Istanbul
process.env.TZ = 'Europe/Istanbul';

const app = express();

// Middleware
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(cors({
  origin: [
    'http://localhost:3000', 'http://localhost:3001', 'http://localhost:5050',
    process.env.CORS_ORIGIN || 'http://192.168.1.3',
    // Local network access için
    /^http:\/\/172\.20\.10\.\d+:\d+$/,  // Local network IP range
    /^http:\/\/192\.168\.\d+\.\d+:\d+$/, // Common local network range
    /^http:\/\/10\.\d+\.\d+\.\d+:\d+$/   // Another common local network range
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'tiny' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Supabase setup
const setupDatabase = async () => {
  try {
    console.log('Connecting to Supabase...');
    const connected = await connectDB();

    if (!connected) {
      throw new Error('Supabase connection failed');
    }

    console.log('Supabase connected successfully');
    return true;
  } catch (error) {
    console.error('Supabase error:', error);
    console.error('Stack trace:', error.stack);
    return false;
  }
};

// API endpoints
app.get('/', (req, res) => {
  res.json({
    name: 'POS Health Check Server',
    version: '1.0.0',
    status: 'OK',
    message: 'Frontend uses Supabase directly - this server only provides health checks',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health', async (req, res) => {
  try {
    const supabaseHealth = await checkDatabaseHealth();

    res.json({
      status: 'OK',
      message: 'POS Frontend + Supabase architecture is running',
      timestamp: new Date().toISOString(),
      database: supabaseHealth,
      architecture: 'Frontend → Supabase (Direct)'
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      message: 'Health check failed',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An error occurred'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Endpoint not found',
    message: 'This server only provides health checks. Frontend uses Supabase directly.'
  });
});

const PORT = process.env.PORT || 5050;

const startServer = async () => {
  console.log('Starting server...');

  try {
    const supabaseSetup = await setupDatabase();
    if (!supabaseSetup) {
      console.error('Supabase setup failed, server not starting');
      process.exit(1);
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running successfully on port ${PORT}`);
      console.log(`Local URL: http://localhost:${PORT}`);
      console.log(`Health Check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Server failed to start:', error);
    console.error('Stack trace:', error.stack);
    process.exit(1);
  }
};

startServer();