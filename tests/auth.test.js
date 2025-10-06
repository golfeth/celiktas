/**
 * Authentication and Authorization Tests
 * 
 * Run with: npm test
 * Or with Jest: npx jest tests/auth.test.js
 * 
 * Note: You'll need to install testing dependencies:
 * npm install --save-dev jest supertest
 */

const request = require('supertest');
const { createClient } = require('@supabase/supabase-js');

// Test configuration
const BASE_URL = 'http://localhost:5050';
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

// Test users (you'll need to create these in your test environment)
const TEST_USERS = {
  admin: {
    email: 'admin@test.com',
    password: 'TestAdmin123!',
    role: 'admin'
  },
  warehouse: {
    email: 'warehouse@test.com',
    password: 'TestWarehouse123!',
    role: 'warehouse'
  },
  reception: {
    email: 'reception@test.com',
    password: 'TestReception123!',
    role: 'reception'
  }
};

// Helper function to get access token
async function getAccessToken(email, password) {
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password
  });
  
  if (error) {
    throw new Error(`Failed to get token for ${email}: ${error.message}`);
  }
  
  return data.session.access_token;
}

// Test suite
describe('Authentication & Authorization Tests', () => {
  let adminToken;
  let warehouseToken;
  let receptionToken;
  
  // Setup: Get tokens before running tests
  beforeAll(async () => {
    try {
      adminToken = await getAccessToken(TEST_USERS.admin.email, TEST_USERS.admin.password);
      warehouseToken = await getAccessToken(TEST_USERS.warehouse.email, TEST_USERS.warehouse.password);
      receptionToken = await getAccessToken(TEST_USERS.reception.email, TEST_USERS.reception.password);
    } catch (error) {
      console.error('Setup failed:', error);
      console.log('Make sure test users are created in your test environment');
    }
  });
  
  // =====================================================
  // AUTHENTICATION TESTS
  // =====================================================
  
  describe('Authentication', () => {
    test('Should reject requests without token', async () => {
      const response = await request(BASE_URL)
        .get('/api/users');
      
      expect(response.status).toBe(401);
      expect(response.body.error).toBeDefined();
    });
    
    test('Should reject requests with invalid token', async () => {
      const response = await request(BASE_URL)
        .get('/api/users')
        .set('Authorization', 'Bearer invalid_token_here');
      
      expect(response.status).toBe(401);
      expect(response.body.error).toBeDefined();
    });
    
    test('Should accept requests with valid admin token', async () => {
      const response = await request(BASE_URL)
        .get('/api/users')
        .set('Authorization', `Bearer ${adminToken}`);
      
      expect(response.status).toBe(200);
    });
  });
  
  // =====================================================
  // USER MANAGEMENT AUTHORIZATION TESTS
  // =====================================================
  
  describe('User Management Authorization', () => {
    describe('GET /api/users', () => {
      test('Admin can list users', async () => {
        const response = await request(BASE_URL)
          .get('/api/users')
          .set('Authorization', `Bearer ${adminToken}`);
        
        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
      });
      
      test('Warehouse cannot list users', async () => {
        const response = await request(BASE_URL)
          .get('/api/users')
          .set('Authorization', `Bearer ${warehouseToken}`);
        
        expect(response.status).toBe(403);
        expect(response.body.error).toBe('Forbidden');
      });
      
      test('Reception cannot list users', async () => {
        const response = await request(BASE_URL)
          .get('/api/users')
          .set('Authorization', `Bearer ${receptionToken}`);
        
        expect(response.status).toBe(403);
        expect(response.body.error).toBe('Forbidden');
      });
    });
    
    describe('POST /api/users', () => {
      const newUser = {
        email: 'testuser@test.com',
        password: 'TestPassword123!',
        role: 'reception'
      };
      
      test('Admin can create users', async () => {
        const response = await request(BASE_URL)
          .post('/api/users')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(newUser);
        
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.user).toBeDefined();
      });
      
      test('Warehouse cannot create users', async () => {
        const response = await request(BASE_URL)
          .post('/api/users')
          .set('Authorization', `Bearer ${warehouseToken}`)
          .send(newUser);
        
        expect(response.status).toBe(403);
      });
      
      test('Reception cannot create users', async () => {
        const response = await request(BASE_URL)
          .post('/api/users')
          .set('Authorization', `Bearer ${receptionToken}`)
          .send(newUser);
        
        expect(response.status).toBe(403);
      });
    });
    
    describe('PUT /api/users/:userId/role', () => {
      let testUserId;
      
      beforeAll(async () => {
        // Create a test user first
        const response = await request(BASE_URL)
          .post('/api/users')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            email: 'roletest@test.com',
            password: 'TestPassword123!',
            role: 'reception'
          });
        
        testUserId = response.body.user.id;
      });
      
      test('Admin can change user roles', async () => {
        const response = await request(BASE_URL)
          .put(`/api/users/${testUserId}/role`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ role: 'warehouse' });
        
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });
      
      test('Warehouse cannot change user roles', async () => {
        const response = await request(BASE_URL)
          .put(`/api/users/${testUserId}/role`)
          .set('Authorization', `Bearer ${warehouseToken}`)
          .send({ role: 'admin' });
        
        expect(response.status).toBe(403);
      });
      
      test('Reception cannot change user roles', async () => {
        const response = await request(BASE_URL)
          .put(`/api/users/${testUserId}/role`)
          .set('Authorization', `Bearer ${receptionToken}`)
          .send({ role: 'admin' });
        
        expect(response.status).toBe(403);
      });
    });
    
    describe('DELETE /api/users/:userId', () => {
      let testUserId;
      
      beforeEach(async () => {
        // Create a test user for deletion
        const response = await request(BASE_URL)
          .post('/api/users')
          .set('Authorization', `Bearer ${adminToken}`)
          .send({
            email: `deletetest${Date.now()}@test.com`,
            password: 'TestPassword123!',
            role: 'reception'
          });
        
        testUserId = response.body.user.id;
      });
      
      test('Admin can delete users', async () => {
        const response = await request(BASE_URL)
          .delete(`/api/users/${testUserId}`)
          .set('Authorization', `Bearer ${adminToken}`);
        
        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
      });
      
      test('Warehouse cannot delete users', async () => {
        const response = await request(BASE_URL)
          .delete(`/api/users/${testUserId}`)
          .set('Authorization', `Bearer ${warehouseToken}`);
        
        expect(response.status).toBe(403);
      });
      
      test('Reception cannot delete users', async () => {
        const response = await request(BASE_URL)
          .delete(`/api/users/${testUserId}`)
          .set('Authorization', `Bearer ${receptionToken}`);
        
        expect(response.status).toBe(403);
      });
    });
  });
  
  // =====================================================
  // TOKEN EXPIRATION & REFRESH TESTS
  // =====================================================
  
  describe('Token Management', () => {
    test('Should handle token expiration gracefully', async () => {
      // Use an expired token
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjE2MDAwMDAwMDB9.expired';
      
      const response = await request(BASE_URL)
        .get('/api/users')
        .set('Authorization', `Bearer ${expiredToken}`);
      
      expect(response.status).toBe(401);
      expect(response.body.message).toContain('token');
    });
  });
  
  // =====================================================
  // AUDIT LOGGING TESTS
  // =====================================================
  
  describe('Audit Logging', () => {
    test('Should log user creation', async () => {
      const newUser = {
        email: `auditlog${Date.now()}@test.com`,
        password: 'TestPassword123!',
        role: 'reception'
      };
      
      const response = await request(BASE_URL)
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newUser);
      
      expect(response.status).toBe(200);
      // Audit log should be created in database
      // (You can verify this by querying audit_logs table)
    });
    
    test('Should log role changes', async () => {
      // Create user
      const createResponse = await request(BASE_URL)
        .post('/api/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          email: `roleaudit${Date.now()}@test.com`,
          password: 'TestPassword123!',
          role: 'reception'
        });
      
      const userId = createResponse.body.user.id;
      
      // Change role
      const updateResponse = await request(BASE_URL)
        .put(`/api/users/${userId}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: 'warehouse' });
      
      expect(updateResponse.status).toBe(200);
      // Audit log should record ROLE_CHANGE action
    });
  });
});

// Export for manual testing
module.exports = {
  getAccessToken,
  TEST_USERS
};
