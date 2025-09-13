#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

async function setupEnvironment() {
  console.log('🚀 POS System Environment Setup\n');
  
  try {
    const environment = await question('Select environment (development/production): ');
    
    if (!['development', 'production'].includes(environment)) {
      console.log('❌ Invalid environment. Please select development or production.');
      process.exit(1);
    }

    console.log(`\n📝 Setting up ${environment} environment...\n`);

    if (environment === 'development') {
      await setupDevelopment();
    } else {
      await setupProduction();
    }

    console.log('\n✅ Environment setup completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('1. Update the .env file with your actual values');
    console.log('2. For production: Update MongoDB Atlas password');
    console.log('3. For production: Change JWT secret and admin credentials');
    console.log('4. Run: npm run dev (for development) or npm run start:prod (for production)');

  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    process.exit(1);
  } finally {
    rl.close();
  }
}

async function setupDevelopment() {
  console.log('🔧 Development Environment Setup\n');
  
  const mongoUri = await question('MongoDB URI (default: mongodb://localhost:27017/pos): ') || 'mongodb://localhost:27017/pos';
  const jwtSecret = await question('JWT Secret (default: dev-secret-key): ') || 'dev-secret-key';
  const adminUser = await question('Admin Username (default: admin): ') || 'admin';
  const adminPass = await question('Admin PIN (6 digits, default: 123456): ') || '123456';
  const port = await question('Server Port (default: 5050): ') || '5050';

  const envContent = `# Development Environment Configuration
NODE_ENV=development
PORT=${port}

# Local MongoDB for development
MONGODB_URI=${mongoUri}

# JWT Configuration
JWT_SECRET=${jwtSecret}

# Admin Credentials
ADMIN_USERNAME=${adminUser}
ADMIN_PASSWORD=${adminPass}

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# Frontend URL
FRONTEND_URL=http://localhost:3000
`;

  fs.writeFileSync('.env', envContent);
  console.log('✅ Created .env file for development');
}

async function setupProduction() {
  console.log('🔧 Production Environment Setup\n');
  
  const mongoUri = await question('MongoDB Atlas URI (required): ');
  if (!mongoUri) {
    console.log('❌ MongoDB Atlas URI is required for production');
    process.exit(1);
  }

  const jwtSecret = await question('JWT Secret (required): ');
  if (!jwtSecret) {
    console.log('❌ JWT Secret is required for production');
    process.exit(1);
  }

  const adminUser = await question('Admin Username (default: admin): ') || 'admin';
  const adminPass = await question('Admin PIN (6 digits, required): ');
  if (!adminPass || !/^\d{6}$/.test(adminPass)) {
    console.log('❌ Admin PIN must be 6 digits for production');
    process.exit(1);
  }

  const frontendUrl = await question('Frontend URL (default: https://your-domain.com): ') || 'https://your-domain.com';
  const port = await question('Server Port (default: 5050): ') || '5050';

  const envContent = `# Production Environment Configuration
NODE_ENV=production
PORT=${port}

# MongoDB Atlas for production
MONGODB_URI=${mongoUri}

# JWT Configuration
JWT_SECRET=${jwtSecret}

# Admin Credentials
ADMIN_USERNAME=${adminUser}
ADMIN_PASSWORD=${adminPass}

# CORS Configuration
CORS_ORIGIN=${frontendUrl}

# Frontend URL
FRONTEND_URL=${frontendUrl}
`;

  fs.writeFileSync('.env', envContent);
  console.log('✅ Created .env file for production');
}

// Run setup if this file is executed directly
if (require.main === module) {
  setupEnvironment();
}

module.exports = { setupEnvironment, setupDevelopment, setupProduction };
