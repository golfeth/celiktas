const express = require('express');
const { connectDB, checkDatabaseHealth } = require('./config/database');
const { requireAuth, requireAdmin } = require('./middleware/authMiddleware');
const { auditLog, AUDIT_ACTIONS, AUDIT_RESOURCES } = require('./middleware/auditLogger');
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

// Supabase Admin SDK setup
const { createClient } = require('@supabase/supabase-js');
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY // Service role key for admin operations
);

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

// User Management API endpoints (Admin only)
app.post('/api/users', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { email, password, role } = req.body;
    
    if (!email || !password || !role) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Email, password, and role are required'
      });
    }

    // Create user with admin SDK (bypasses signup restrictions)
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Auto-confirm email
      user_metadata: {
        role: role
      }
    });

    if (error) {
      console.error('User creation error:', error);
      return res.status(400).json({
        error: 'User creation failed',
        message: error.message
      });
    }

    // Log user creation
    await auditLog(req, AUDIT_ACTIONS.CREATE, AUDIT_RESOURCES.USER, data.user.id, {
      email: data.user.email,
      role: role
    });

    res.json({
      success: true,
      message: 'User created successfully',
      user: {
        id: data.user.id,
        email: data.user.email,
        role: role,
        created_at: data.user.created_at
      }
    });

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({
      error: 'Server error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

app.get('/api/users', requireAuth, requireAdmin, async (req, res) => {
  try {
    // Get all users with admin SDK
    const { data, error } = await supabaseAdmin.auth.admin.listUsers();

    if (error) {
      console.error('Users fetch error:', error);
      return res.status(400).json({
        error: 'Failed to fetch users',
        message: error.message
      });
    }

    // Format users data
    const users = data.users.map(user => ({
      id: user.id,
      user_id: user.id,
      email: user.email,
      role: user.user_metadata?.role || 'reception',
      created_at: user.created_at,
      auth: {
        users: {
          email: user.email
        }
      }
    }));

    res.json(users);

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({
      error: 'Server error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

app.put('/api/users/:userId/role', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({
        error: 'Missing role',
        message: 'Role is required'
      });
    }

    // Update user role with admin SDK
    const { data, error } = await supabaseAdmin.auth.admin.updateUserById(userId, {
      user_metadata: {
        role: role
      }
    });

    if (error) {
      console.error('Role update error:', error);
      return res.status(400).json({
        error: 'Role update failed',
        message: error.message
      });
    }

    // Log role change
    await auditLog(req, AUDIT_ACTIONS.ROLE_CHANGE, AUDIT_RESOURCES.USER, userId, {
      oldRole: data.user.user_metadata?.role,
      newRole: role,
      email: data.user.email
    });

    res.json({
      success: true,
      message: 'Role updated successfully',
      user: {
        id: data.user.id,
        email: data.user.email,
        role: role
      }
    });

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({
      error: 'Server error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

app.delete('/api/users/:userId', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { userId } = req.params;

    // Get user info before deletion for audit log
    const { data: userData } = await supabaseAdmin.auth.admin.getUserById(userId);
    const userEmail = userData?.user?.email || 'unknown';

    // Delete user with admin SDK
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);

    if (error) {
      console.error('User deletion error:', error);
      return res.status(400).json({
        error: 'User deletion failed',
        message: error.message
      });
    }

    // Log user deletion
    await auditLog(req, AUDIT_ACTIONS.DELETE, AUDIT_RESOURCES.USER, userId, {
      email: userEmail
    });

    res.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({
      error: 'Server error',
      message: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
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