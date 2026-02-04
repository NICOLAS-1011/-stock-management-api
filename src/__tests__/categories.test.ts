import request from 'supertest';
import app from '../app';
import prisma from '../utils/prisma';
import { getAdminToken, createTestUser } from './setup';

describe('Category Endpoints', () => {
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    adminToken = await getAdminToken();
    const { token } = await createTestUser('USER');
    userToken = token;
  });

  describe('GET /api/categories', () => {
    it('should list all categories with auth', async () => {
      await prisma.category.createMany({
        data: [
          { name: 'Electronics', description: 'Electronic items' },
          { name: 'Furniture', description: 'Office furniture' },
        ],
      });

      const res = await request(app)
        .get('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.length).toBeGreaterThanOrEqual(2);
    });

    it('should return 401 without token', async () => {
      const res = await request(app).get('/api/categories');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/categories/:id', () => {
    it('should get single category', async () => {
      const category = await prisma.category.create({
        data: { name: 'Test Category', description: 'Test description' },
      });

      const res = await request(app)
        .get(`/api/categories/${category.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe('Test Category');
      expect(res.body.data.description).toBe('Test description');
    });

    it('should return 404 for non-existent category', async () => {
      const res = await request(app)
        .get('/api/categories/99999')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/categories', () => {
    it('should create category as admin', async () => {
      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'New Category',
          description: 'New description',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe('New Category');
      expect(res.body.data.description).toBe('New description');
    });

    it('should return 403 for non-admin user', async () => {
      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Forbidden Category',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toContain('Insufficient permissions');
    });

    it('should return 400 for duplicate name', async () => {
      await prisma.category.create({
        data: { name: 'Duplicate Category' },
      });

      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Duplicate Category',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toContain('already exists');
    });

    it('should return 400 for missing name', async () => {
      const res = await request(app)
        .post('/api/categories')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          description: 'No name provided',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('PUT /api/categories/:id', () => {
    it('should update category as admin', async () => {
      const category = await prisma.category.create({
        data: { name: 'Old Name', description: 'Old description' },
      });

      const res = await request(app)
        .put(`/api/categories/${category.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Updated Name',
          description: 'Updated description',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.name).toBe('Updated Name');
      expect(res.body.data.description).toBe('Updated description');
    });

    it('should return 403 for non-admin user', async () => {
      const category = await prisma.category.create({
        data: { name: 'Test Category' },
      });

      const res = await request(app)
        .put(`/api/categories/${category.id}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Forbidden Update',
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });

  describe('DELETE /api/categories/:id', () => {
    it('should delete category without products', async () => {
      const category = await prisma.category.create({
        data: { name: 'Empty Category' },
      });

      const res = await request(app)
        .delete(`/api/categories/${category.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(category.id);

      const deleted = await prisma.category.findUnique({
        where: { id: category.id },
      });
      expect(deleted).toBeNull();
    });

    it('should return 409 when deleting category with products', async () => {
      const category = await prisma.category.create({
        data: { name: 'Category with Products' },
      });

      const supplier = await prisma.supplier.create({
        data: { name: 'Test Supplier' },
      });

      await prisma.product.create({
        data: {
          sku: 'TEST-001',
          name: 'Test Product',
          price: 100,
          categoryId: category.id,
          supplierId: supplier.id,
        },
      });

      const res = await request(app)
        .delete(`/api/categories/${category.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toContain('Cannot delete category');
    });

    it('should return 403 for non-admin user', async () => {
      const category = await prisma.category.create({
        data: { name: 'Test Category' },
      });

      const res = await request(app)
        .delete(`/api/categories/${category.id}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });
  });
});
