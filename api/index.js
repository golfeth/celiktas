const express = require('express');
const { connectDB } = require('../config/database');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

// Set timezone
process.env.TZ = 'Europe/Istanbul';

const authRoutes = require('../routes/auth');
const productRoutes = require('../routes/products');
const customerRoutes = require('../routes/customers');
const salesRoutes = require('../routes/sales');
const categoryRoutes = require('../routes/categories');

const app = express();

// Database setup
let dbConnected = false;
const setupDatabase = async () => {
  if (!dbConnected) {
    try {
      await connectDB();
      dbConnected = true;
    } catch (error) {
      console.error('Database error:', error);
    }
  }
};

// Middleware
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(cors({
  origin: true, // Allow all origins on Vercel
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/auth', authRoutes);
app.use('/products', productRoutes);
app.use('/customers', customerRoutes);
app.use('/sales', salesRoutes);
app.use('/categories', categoryRoutes);

// Health check
app.get('/', (req, res) => {
  res.json({
    name: 'POS System API',
    version: '1.0.0',
    status: 'OK',
    message: 'API is running',
    timestamp: new Date().toISOString()
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'POS API is running',
    timestamp: new Date().toISOString()
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Server error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'An error occurred'
  });
});

// Vercel serverless function
module.exports = async (req, res) => {
  await setupDatabase();
  return app(req, res);
};
