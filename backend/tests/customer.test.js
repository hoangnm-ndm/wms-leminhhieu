import request from 'supertest';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';

describe('Customer Module Integration Tests', () => {
  let adminToken = '';
  let customerId = null;

  beforeAll(async () => {
    await prisma.customer.deleteMany({ where: { code: { startsWith: 'TEST-CUS-' } } });
    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@wms.com', password: 'Admin123456' });
    adminToken = login.body.accessToken;
  });

  afterAll(async () => {
    await prisma.customer.deleteMany({ where: { code: { startsWith: 'TEST-CUS-' } } });
    await prisma.$disconnect();
  });

  it('should require auth', async () => {
    const res = await request(app).get('/api/v1/customers');
    expect(res.status).toBe(401);
  });

  it('should create customer', async () => {
    const res = await request(app)
      .post('/api/v1/customers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Customer',
        code: 'test-cus-01',
        email: 'cus@test.com',
      });
    expect(res.status).toBe(201);
    expect(res.body.code).toBe('TEST-CUS-01');
    customerId = res.body.id;
  });

  it('should reject duplicate code', async () => {
    const res = await request(app)
      .post('/api/v1/customers')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Dup', code: 'TEST-CUS-01' });
    expect(res.status).toBe(409);
  });

  it('should list customers', async () => {
    const res = await request(app)
      .get('/api/v1/customers')
      .query({ search: 'TEST-CUS' })
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBeGreaterThan(0);
  });

  it('should update and toggle status', async () => {
    const updated = await request(app)
      .put(`/api/v1/customers/${customerId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ phone: '0911111111' });
    expect(updated.status).toBe(200);

    const patched = await request(app)
      .patch(`/api/v1/customers/${customerId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'INACTIVE' });
    expect(patched.status).toBe(200);
    expect(patched.body.status).toBe('INACTIVE');
  });

  it('should return 404', async () => {
    const res = await request(app)
      .get('/api/v1/customers/999999')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(404);
  });
});
