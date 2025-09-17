const { supabase } = require('./supabase');
const { validateEnvironment } = require('./environment');

/**
 * Connect to the database (Supabase)
 * This function validates the environment and tests the connection
 */
const connectDB = async () => {
  try {
    // Validate environment variables
    const config = validateEnvironment();
    console.log('✅ Environment variables validated');

    // Test Supabase connection
    const { data, error } = await supabase
      .from('products')
      .select('count')
      .limit(1);

    if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows found" which is fine
      throw error;
    }

    console.log('✅ Database connection established');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    throw error;
  }
};

/**
 * Check database health
 * This function performs a simple query to verify the database is accessible
 */
const checkDatabaseHealth = async () => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('count')
      .limit(1);

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    return {
      status: 'healthy',
      message: 'Database is accessible',
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    return {
      status: 'unhealthy',
      message: `Database error: ${error.message}`,
      timestamp: new Date().toISOString()
    };
  }
};

module.exports = {
  connectDB,
  checkDatabaseHealth
};
