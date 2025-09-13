const { verifyUserSession } = require('../config/supabase');

// Supabase token verification middleware
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Token not found'
      });
    }

    // Verify token with Supabase
    const user = await verifyUserSession(token);
    
    if (!user) {
      return res.status(401).json({
        error: 'Access denied',
        message: 'Invalid or expired token'
      });
    }

    // Add user to request object
    req.user = {
      id: user.id,
      email: user.email,
      user_metadata: user.user_metadata || {},
      app_metadata: user.app_metadata || {},
      isAdmin: user.app_metadata?.role === 'admin' || user.user_metadata?.role === 'admin'
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({
      error: 'Server error',
      message: 'Token verification error'
    });
  }
};

// Admin control middleware
const requireAdmin = (req, res, next) => {
  if (!req.user || !req.user.isAdmin) {
    return res.status(403).json({
      error: 'Unauthorized operation',
      message: 'Admin privileges required for this operation'
    });
  }
  next();
};

module.exports = {
  authenticateToken,
  requireAdmin
}; 