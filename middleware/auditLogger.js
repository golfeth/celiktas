const { supabaseAdmin } = require('../config/supabase');

/**
 * Audit Log Actions
 */
const AUDIT_ACTIONS = {
  CREATE: 'CREATE',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  VIEW: 'VIEW',
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  ROLE_CHANGE: 'ROLE_CHANGE'
};

/**
 * Audit Log Resources
 */
const AUDIT_RESOURCES = {
  USER: 'USER',
  PRODUCT: 'PRODUCT',
  CUSTOMER: 'CUSTOMER',
  SALE: 'SALE',
  CATEGORY: 'CATEGORY',
  CAR: 'CAR',
  BONUS: 'BONUS'
};

/**
 * Log an audit event
 * 
 * @param {Object} req - Express request object (with user attached by auth middleware)
 * @param {string} action - Action performed (from AUDIT_ACTIONS)
 * @param {string} resource - Resource type (from AUDIT_RESOURCES)
 * @param {string} resourceId - ID of the resource
 * @param {Object} additionalData - Additional data to log (optional)
 */
const auditLog = async (req, action, resource, resourceId, additionalData = {}) => {
  try {
    const log = {
      user_id: req.user?.id || null,
      user_email: req.user?.email || 'anonymous',
      user_role: req.userRole || 'unknown',
      action: action,
      resource: resource,
      resource_id: resourceId?.toString() || null,
      ip_address: req.ip || req.connection?.remoteAddress || 'unknown',
      user_agent: req.headers['user-agent'] || 'unknown',
      additional_data: additionalData,
      timestamp: new Date().toISOString(),
      created_at: new Date().toISOString()
    };

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.log('🔍 Audit Log:', {
        user: log.user_email,
        role: log.user_role,
        action: `${log.action} ${log.resource}`,
        resourceId: log.resource_id,
        ip: log.ip_address
      });
    }

    // Save to Supabase
    // Note: You'll need to create an 'audit_logs' table in Supabase
    // For now, we'll just log to console if table doesn't exist
    try {
      const { error } = await supabaseAdmin
        .from('audit_logs')
        .insert([log]);

      if (error) {
        // If table doesn't exist, just log to console
        if (error.code === '42P01') {
          console.warn('⚠️  Audit logs table not found. Please create it using the migration script.');
          console.log('Audit log would have been:', log);
        } else {
          throw error;
        }
      }
    } catch (dbError) {
      console.error('Failed to save audit log to database:', dbError);
      // Don't throw error - we don't want audit logging to break the main flow
    }

  } catch (error) {
    console.error('Error in audit logging:', error);
    // Don't throw error - logging failures shouldn't break the application
  }
};

/**
 * Express middleware for automatic audit logging
 * Logs all requests to protected endpoints
 */
const auditMiddleware = (action, resource) => {
  return async (req, res, next) => {
    // Store original send function
    const originalSend = res.send;

    // Override send function to log after successful response
    res.send = function(data) {
      // Only log successful requests (2xx status codes)
      if (res.statusCode >= 200 && res.statusCode < 300) {
        const resourceId = req.params.id || req.params.userId || req.params.productId || null;
        
        // Don't await - log asynchronously to avoid blocking response
        auditLog(req, action, resource, resourceId).catch(err => {
          console.error('Async audit log error:', err);
        });
      }

      // Call original send
      originalSend.call(this, data);
    };

    next();
  };
};

/**
 * Create audit log table SQL
 * Run this in Supabase SQL Editor
 */
const AUDIT_TABLE_MIGRATION = `
-- Create audit_logs table
CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID,
  user_email TEXT NOT NULL,
  user_role TEXT NOT NULL,
  action TEXT NOT NULL,
  resource TEXT NOT NULL,
  resource_id TEXT,
  ip_address TEXT,
  user_agent TEXT,
  additional_data JSONB,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource ON audit_logs(resource);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);

-- Enable RLS
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Admin can view all logs
CREATE POLICY "Admin can view all audit logs" ON audit_logs
FOR SELECT
TO authenticated
USING (
  (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
);

-- No one can modify audit logs (immutable)
-- Only insert through backend
CREATE POLICY "No updates on audit logs" ON audit_logs
FOR UPDATE
TO authenticated
USING (false);

CREATE POLICY "No deletes on audit logs" ON audit_logs
FOR DELETE
TO authenticated
USING (false);

-- Comment
COMMENT ON TABLE audit_logs IS 'Audit log for tracking all critical operations in the system';
`;

module.exports = {
  auditLog,
  auditMiddleware,
  AUDIT_ACTIONS,
  AUDIT_RESOURCES,
  AUDIT_TABLE_MIGRATION
};
