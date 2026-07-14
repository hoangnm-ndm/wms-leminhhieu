import request from 'supertest';
import app from '../src/app.js';
import prisma from '../src/config/prisma.js';

describe('Product Module Integration Tests', () => {
  let adminToken = '';
  let categoryId = null;
  let productId = null;

  beforeAll(async () => {
    await prisma.product.deleteMany({ where: { sku: { startsWith: 'TEST-SKU-' } } });
    await prisma.productCategory.deleteMany({ where: { code: { startsWith: 'TEST-CAT-' } } });

    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'admin@wms.com', password: 'Admin123456' });
    expect(login.status).toBe(200);
    adminToken = login.body.accessToken;
  });

  afterAll(async () => {
    await prisma.product.deleteMany({ where: { sku: { startsWith: 'TEST-SKU-' } } });
    await prisma.productCategory.deleteMany({ where: { code: { startsWith: 'TEST-CAT-' } } });
    await prisma.$disconnect();
  });

  describe('Categories', () => {
    it('should create category', async () => {
      const res = await request(app)
        .post('/api/v1/product-categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Test Category', code: 'test-cat-01', description: 'Demo' });

      expect(res.status).toBe(201);
      expect(res.body.code).toBe('TEST-CAT-01');
      categoryId = res.body.id;
    });

    it('should reject duplicate category code', async () => {
      const res = await request(app)
        .post('/api/v1/product-categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Dup', code: 'TEST-CAT-01' });
      expect(res.status).toBe(409);
    });

    it('should list category options', async () => {
      const res = await request(app)
        .get('/api/v1/product-categories/options')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.some((c) => c.id === categoryId)).toBe(true);
    });
  });

  describe('Products', () => {
    it('should fail without token', async () => {
      const res = await request(app).get('/api/v1/products');
      expect(res.status).toBe(401);
    });

    it('should create product', async () => {
      const res = await request(app)
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Test Product',
          sku: 'test-sku-01',
          unit: 'pcs',
          categoryId,
          minStock: 5,
          maxStock: 100,
        });

      expect(res.status).toBe(201);
      expect(res.body.sku).toBe('TEST-SKU-01');
      expect(res.body.categoryId).toBe(categoryId);
      productId = res.body.id;
    });

    it('should reject duplicate sku', async () => {
      const res = await request(app)
        .post('/api/v1/products')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Dup', sku: 'TEST-SKU-01', unit: 'pcs', categoryId });
      expect(res.status).toBe(409);
    });

    it('should list products with meta', async () => {
      const res = await request(app)
        .get('/api/v1/products')
        .query({ search: 'TEST-SKU' })
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBeGreaterThan(0);
      expect(res.body.meta).toHaveProperty('total');
    });

    it('should update product', async () => {
      const res = await request(app)
        .put(`/api/v1/products/${productId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Test Product Updated', unit: 'box' });
      expect(res.status).toBe(200);
      expect(res.body.name).toBe('Test Product Updated');
    });

    it('should patch status', async () => {
      const res = await request(app)
        .patch(`/api/v1/products/${productId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'INACTIVE' });
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('INACTIVE');
    });

    it('should return 404 for missing product', async () => {
      const res = await request(app)
        .get('/api/v1/products/999999')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(404);
    });

    it('should not delete category with products', async () => {
      const res = await request(app)
        .delete(`/api/v1/product-categories/${categoryId}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(409);
    });
  });
});
