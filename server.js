const express = require('express');
const path = require('path');
const { connectDB, checkDatabaseHealth } = require('./config/database');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

// Set timezone to Istanbul
process.env.TZ = 'Europe/Istanbul';

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const customerRoutes = require('./routes/customers');
const categoryRoutes = require('./routes/categories');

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

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/categories', categoryRoutes);

// API endpoints
app.get('/', (req, res) => {
  res.json({
    name: 'POS API',
    version: '1.0.0',
    status: 'OK',
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/health', async (req, res) => {
  try {
    const supabaseHealth = await checkDatabaseHealth();

    res.json({
      status: 'OK',
      message: 'POS API is running with Supabase',
      timestamp: new Date().toISOString(),
      database: supabaseHealth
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

// API 404 handler
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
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