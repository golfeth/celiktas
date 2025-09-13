const path = require('path');
require('dotenv').config();

/**
 * Load environment-specific configuration
 * @param {string} env - Environment name (development, production, test)
 */
const loadEnvironmentConfig = (env = process.env.NODE_ENV || 'development') => {
  const envFile = `.env.${env}`;
  const envPath = path.resolve(process.cwd(), envFile);
  
  // Load environment-specific file if it exists
  try {
    require('dotenv').config({ path: envPath });
    console.log(`📁 Loaded environment config: ${envFile}`);
  } catch (error) {
    console.log(`⚠️  Environment config file not found: ${envFile}, using default .env`);
  }

  return {
    NODE_ENV: process.env.NODE_ENV || 'development',
    PORT: parseInt(process.env.PORT) || 5050,
    SUPABASE_URL: process.env.SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
    CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
    FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000'
  };
};

/**
 * Get Supabase configuration based on environment
 */
const getSupabaseConfig = () => {
  const config = loadEnvironmentConfig();
  
  return {
    url: config.SUPABASE_URL,
    serviceRoleKey: config.SUPABASE_SERVICE_ROLE_KEY,
    anonKey: config.SUPABASE_ANON_KEY,
    environment: config.NODE_ENV
  };
};

/**
 * Validate required environment variables
 */
const validateEnvironment = () => {
  const config = loadEnvironmentConfig();
  const required = ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'];
  const missing = required.filter(key => !config[key]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
  
  return config;
};

module.exports = {
  loadEnvironmentConfig,
  getSupabaseConfig,
  validateEnvironment
};
