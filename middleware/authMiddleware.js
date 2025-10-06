const { createClient } = require('@supabase/supabase-js');

// Supabase client for token verification
// Use anon key for verifying client tokens
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

/**
 * Authentication Middleware
 * Verifies JWT token and attaches user to request
 */
const requireAuth = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    console.log('🔐 Auth middleware - Header:', authHeader?.substring(0, 30) + '...');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ No valid auth header');
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication token is required'
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    console.log('🔑 Token extracted, length:', token.length);

    // Verify token with Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error) {
      console.log('❌ Token verification error:', error.message);
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or expired token',
        details: error.message
      });
    }
    
    if (!user) {
      console.log('❌ No user found');
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Invalid or expired token'
      });
    }

    console.log('✅ User authenticated:', user.email, 'Role:', user.user_metadata?.role);
    
    // Attach user and role to request
    req.user = user;
    req.userRole = user.user_metadata?.role || 'reception';
    
    next();
  } catch (error) {
    console.error('❌ Auth middleware error:', error);
    return res.status(500).json({
      error: 'Server error',
      message: 'Authentication failed'
    });
  }
};

/**
 * Permission definitions for each role
 */
const PERMISSIONS = {
  admin: [
    'dashboard', 'customers', 'products', 'settings', 'users', 'reports',
    'customers:create', 'customers:read', 'customers:update', 'customers:delete',
    'products:create', 'products:read', 'products:update', 'products:delete',
    'products:view_prices', 'products:edit_prices',
    'users:create', 'users:read', 'users:update', 'users:delete',
    'reports:view', 'reports:export',
    'sales:create', 'sales:read', 'sales:update', 'sales:delete',
    'cars:create', 'cars:read', 'cars:update', 'cars:delete',
    'bonuses:view', 'bonuses:edit'
  ],
  warehouse: [
    'dashboard', 'products',
    'products:create', 'products:read', 'products:update', 'products:delete',
    'products:view_prices',
    'cars:create', 'cars:read', 'cars:update', 'cars:delete'
  ],
  reception: [
    'dashboard', 'customers',
    'customers:create', 'customers:read', 'customers:update', 'customers:delete',
    'sales:create', 'sales:read'
  ]
};

/**
 * Check if user has required permission
 */
const hasPermission = (userRole, requiredPermission) => {
  if (!userRole || !PERMISSIONS[userRole]) {
    return false;
  }
  
  return PERMISSIONS[userRole].includes(requiredPermission);
};

/**
 * Authorization Middleware Factory
 * Creates middleware that checks for specific permission
 * 
 * @param {string} permission - Required permission (e.g., 'products:read')
 */
const requirePermission = (permission) => {
  return (req, res, next) => {
    const userRole = req.userRole;

    if (!userRole) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'User role not found'
      });
    }

    if (!hasPermission(userRole, permission)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: `You do not have permission to perform this action. Required: ${permission}`
      });
    }

    next();
  };
};

/**
 * Role-based middleware
 */
const requireAdmin = (req, res, next) => {
  if (req.userRole !== 'admin') {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'Admin access required'
    });
  }
  next();
};

const requireWarehouse = (req, res, next) => {
  if (req.userRole !== 'warehouse' && req.userRole !== 'admin') {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'Warehouse or admin access required'
    });
  }
  next();
};

const requireReception = (req, res, next) => {
  if (req.userRole !== 'reception' && req.userRole !== 'admin') {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'Reception or admin access required'
    });
  }
  next();
};

module.exports = {
  requireAuth,
  requirePermission,
  requireAdmin,
  requireWarehouse,
  requireReception,
  hasPermission,
  PERMISSIONS
};
