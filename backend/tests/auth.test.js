import request from 'supertest';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';

describe('Auth & User Integration Tests', () => {
  let adminToken = '';
  let testUserId = null;

  beforeAll(async () => {
    // Clear any leftover test data
    await prisma.user.deleteMany({
      where: {
        email: { in: ['test-operator@wms.com', 'test-operator-updated@wms.com'] }
      }
    });
  });

  afterAll(async () => {
    // Cleanup test data
    if (testUserId) {
      await prisma.user.delete({
        where: { id: testUserId }
      }).catch(() => null);
    }
    await prisma.$disconnect();
  });

  describe('POST /api/v1/auth/login', () => {
    it('should login successfully with valid admin credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'admin@wms.com',
          password: 'Admin123456',
        });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('accessToken');
      expect(res.body.user).toHaveProperty('email', 'admin@wms.com');
      expect(res.body.user).toHaveProperty('role', 'ADMIN');
      
      adminToken = res.body.accessToken;
    });

    it('should fail to login with wrong credentials', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: 'admin@wms.com',
          password: 'WrongPassword',
        });

      expect(res.status).toBe(401);
      expect(res.body).toHaveProperty('message', 'Invalid email or password');
    });
  });

  describe('GET /api/v1/users', () => {
    it('should fail to list users without access token', async () => {
      const res = await request(app).get('/api/v1/users');
      expect(res.status).toBe(401);
    });

    it('should retrieve list of users with admin token', async () => {
      const res = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeGreaterThan(0);
    });
  });

  describe('POST /api/v1/users', () => {
    it('should successfully create a new user', async () => {
      // Find role WAREHOUSE_MANAGER
      const managerRole = await prisma.role.findFirst({
        where: { code: 'WAREHOUSE_MANAGER' }
      });

      const res = await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          username: 'Test Operator',
          email: 'test-operator@wms.com',
          password: 'Password123!',
          roleId: managerRole.id,
          status: 'ACTIVE',
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('email', 'test-operator@wms.com');
      expect(res.body).toHaveProperty('username', 'Test Operator');
      expect(res.body).not.toHaveProperty('passwordHash');

      testUserId = res.body.id;
    });

    it('should fail to create a user with duplicate email', async () => {
      const managerRole = await prisma.role.findFirst({
        where: { code: 'WAREHOUSE_MANAGER' }
      });

      const res = await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          username: 'Duplicate Name',
          email: 'test-operator@wms.com',
          password: 'Password123!',
          roleId: managerRole.id,
          status: 'ACTIVE',
        });

      expect(res.status).toBe(409);
      expect(res.body).toHaveProperty('message', 'Email is already registered');
    });

    it('should fail validation with invalid email format', async () => {
      const managerRole = await prisma.role.findFirst({
        where: { code: 'WAREHOUSE_MANAGER' }
      });

      const res = await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          username: 'Test User',
          email: 'not-an-email',
          password: 'Password123!',
          roleId: managerRole.id,
          status: 'ACTIVE',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Invalid email');
    });
  });

  describe('PATCH /api/v1/users/:id/status', () => {
    it('should successfully toggle user status', async () => {
      const res = await request(app)
        .patch(`/api/v1/users/${testUserId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          status: 'INACTIVE',
        });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('status', 'INACTIVE');
    });
  });
});
