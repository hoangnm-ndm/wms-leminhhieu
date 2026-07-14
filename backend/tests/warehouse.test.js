import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';

describe('Warehouse Module Integration Tests', () => {
  let adminToken = '';
  let staffToken = '';
  let createdWarehouseId = null;
  const testCode = 'TEST-WH-01';

  beforeAll(async () => {
    await prisma.warehouse.deleteMany({
      where: {
        code: { startsWith: 'TEST-WH-' },
      },
    });

    const adminLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@wms.com', password: 'Admin123456' });

    expect(adminLogin.status).toBe(200);
    adminToken = adminLogin.body.accessToken;

    // Ensure a STAFF user exists for forbidden tests
    const staffRole = await prisma.role.findFirst({ where: { code: 'STAFF' } });
    let staffUser = await prisma.user.findUnique({ where: { email: 'staff-wh-test@wms.com' } });

    if (!staffUser) {
      const passwordHash = await bcrypt.hash('Staff123456', 10);
      staffUser = await prisma.user.create({
        data: {
          username: 'Staff WH Test',
          email: 'staff-wh-test@wms.com',
          passwordHash,
          status: 'ACTIVE',
          roleId: staffRole.id,
        },
      });
    }

    const staffLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'staff-wh-test@wms.com', password: 'Staff123456' });

    if (staffLogin.status === 200) {
      staffToken = staffLogin.body.accessToken;
    }
  });

  afterAll(async () => {
    await prisma.warehouse.deleteMany({
      where: {
        code: { startsWith: 'TEST-WH-' },
      },
    });
    await prisma.$disconnect();
  });

  describe('POST /api/v1/warehouses', () => {
    it('should fail without access token', async () => {
      const res = await request(app)
        .post('/api/v1/warehouses')
        .send({ name: 'Test', code: testCode });

      expect(res.status).toBe(401);
    });

    it('should fail validation when name is missing', async () => {
      const res = await request(app)
        .post('/api/v1/warehouses')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ code: testCode });

      expect(res.status).toBe(400);
    });

    it('should create warehouse successfully and normalize code', async () => {
      const res = await request(app)
        .post('/api/v1/warehouses')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Warehouse 01',
          code: 'test-wh-01',
          address: 'Hanoi',
          capacity: 500,
          description: 'Integration test warehouse',
        });

      expect(res.status).toBe(201);
      expect(res.body).toHaveProperty('code', 'TEST-WH-01');
      expect(res.body).toHaveProperty('name', 'Test Warehouse 01');
      expect(res.body).toHaveProperty('status', 'ACTIVE');
      createdWarehouseId = res.body.id;
    });

    it('should fail with duplicate code', async () => {
      const res = await request(app)
        .post('/api/v1/warehouses')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Duplicate Warehouse',
          code: 'test-wh-01',
        });

      expect(res.status).toBe(409);
      expect(res.body.message).toContain('already exists');
    });

    it('should forbid STAFF from creating warehouse', async () => {
      if (!staffToken) return;

      const res = await request(app)
        .post('/api/v1/warehouses')
        .set('Authorization', `Bearer ${staffToken}`)
        .send({
          name: 'Staff Warehouse',
          code: 'TEST-WH-STAFF',
        });

      expect(res.status).toBe(403);
    });
  });

  describe('GET /api/v1/warehouses', () => {
    it('should list warehouses with pagination meta', async () => {
      const res = await request(app)
        .get('/api/v1/warehouses')
        .query({ search: 'TEST-WH', page: 1, limit: 10 })
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.meta).toHaveProperty('page', 1);
      expect(res.body.meta).toHaveProperty('total');
      expect(res.body.data.some((w) => w.code === 'TEST-WH-01')).toBe(true);
    });

    it('should allow STAFF to read warehouses', async () => {
      if (!staffToken) return;

      const res = await request(app)
        .get('/api/v1/warehouses')
        .set('Authorization', `Bearer ${staffToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
    });
  });

  describe('GET /api/v1/warehouses/:id', () => {
    it('should return warehouse detail', async () => {
      const res = await request(app)
        .get(`/api/v1/warehouses/${createdWarehouseId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('id', createdWarehouseId);
      expect(res.body).toHaveProperty('code', 'TEST-WH-01');
    });

    it('should return 404 for missing warehouse', async () => {
      const res = await request(app)
        .get('/api/v1/warehouses/999999')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
    });
  });

  describe('GET /api/v1/warehouses/options', () => {
    it('should return active warehouse options', async () => {
      const res = await request(app)
        .get('/api/v1/warehouses/options')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.some((w) => w.code === 'TEST-WH-01')).toBe(true);
    });
  });

  describe('PUT /api/v1/warehouses/:id', () => {
    it('should update warehouse successfully', async () => {
      const res = await request(app)
        .put(`/api/v1/warehouses/${createdWarehouseId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Warehouse Updated',
          capacity: 800,
        });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('name', 'Test Warehouse Updated');
      expect(res.body).toHaveProperty('capacity', 800);
    });
  });

  describe('PATCH /api/v1/warehouses/:id/status', () => {
    it('should toggle warehouse status to INACTIVE', async () => {
      const res = await request(app)
        .patch(`/api/v1/warehouses/${createdWarehouseId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'INACTIVE' });

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('status', 'INACTIVE');
    });

    it('should fail with invalid status value', async () => {
      const res = await request(app)
        .patch(`/api/v1/warehouses/${createdWarehouseId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'DISABLED' });

      expect(res.status).toBe(400);
    });
  });
});
