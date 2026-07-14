import request from 'supertest';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';

describe('Supplier Module Integration Tests', () => {
  let adminToken = '';
  let supplierId = null;

  beforeAll(async () => {
    await prisma.supplier.deleteMany({ where: { code: { startsWith: 'TEST-SUP-' } } });
    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@wms.com', password: 'Admin123456' });
    adminToken = login.body.accessToken;
  });

  afterAll(async () => {
    await prisma.supplier.deleteMany({ where: { code: { startsWith: 'TEST-SUP-' } } });
    await prisma.$disconnect();
  });

  it('should require auth', async () => {
    const res = await request(app).get('/api/v1/suppliers');
    expect(res.status).toBe(401);
  });

  it('should validate create payload', async () => {
    const res = await request(app)
      .post('/api/v1/suppliers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'A' });
    expect(res.status).toBe(400);
  });

  it('should create supplier and normalize code', async () => {
    const res = await request(app)
      .post('/api/v1/suppliers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Supplier',
        code: 'test-sup-01',
        email: 'sup@test.com',
        phone: '0900000001',
      });
    expect(res.status).toBe(201);
    expect(res.body.code).toBe('TEST-SUP-01');
    supplierId = res.body.id;
  });

  it('should reject duplicate code', async () => {
    const res = await request(app)
      .post('/api/v1/suppliers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Dup', code: 'TEST-SUP-01' });
    expect(res.status).toBe(409);
  });

  it('should list and filter', async () => {
    const res = await request(app)
      .get('/api/v1/suppliers')
      .query({ search: 'TEST-SUP' })
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.data.some((s) => s.id === supplierId)).toBe(true);
  });

  it('should update supplier', async () => {
    const res = await request(app)
      .put(`/api/v1/suppliers/${supplierId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ contactName: 'Mr A' });
    expect(res.status).toBe(200);
    expect(res.body.contactName).toBe('Mr A');
  });

  it('should patch status and return options', async () => {
    await request(app)
      .patch(`/api/v1/suppliers/${supplierId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'ACTIVE' });

    const options = await request(app)
      .get('/api/v1/suppliers/options')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(options.status).toBe(200);
    expect(options.body.some((s) => s.code === 'TEST-SUP-01')).toBe(true);
  });

  it('should return 404', async () => {
    const res = await request(app)
      .get('/api/v1/suppliers/999999')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });
});
