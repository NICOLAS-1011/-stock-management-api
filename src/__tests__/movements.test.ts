import request from 'supertest';
import app from '../app';
import prisma from '../utils/prisma';
import { getAdminToken, createTestUser } from './setup';

describe('Movement Endpoints', () => {
  let adminToken: string;
  let userToken: string;
  let userId: number;
  let productLocationId: number;
  let targetProductLocationId: number;

  beforeEach(async () => {
    adminToken = await getAdminToken();
    const testUser = await createTestUser('USER');
    userToken = testUser.token;
    userId = testUser.userId;

    const category = await prisma.category.create({
      data: { name: 'Test Category' },
    });

    const supplier = await prisma.supplier.create({
      data: { name: 'Test Supplier' },
    });

    const product = await prisma.product.create({
      data: {
        sku: 'TEST-001',
        name: 'Test Product',
        price: 100,
        categoryId: category.id,
        supplierId: supplier.id,
      },
    });

    const location1 = await prisma.location.create({
      data: { name: 'Location 1' },
    });

    const location2 = await prisma.location.create({
      data: { name: 'Location 2' },
    });

    const pl1 = await prisma.productLocation.create({
      data: {
        productId: product.id,
        locationId: location1.id,
        currentStock: 10,
        minimumStock: 5,
      },
    });

    const pl2 = await prisma.productLocation.create({
      data: {
        productId: product.id,
        locationId: location2.id,
        currentStock: 15,
        minimumStock: 5,
      },
    });

    productLocationId = pl1.id;
    targetProductLocationId = pl2.id;
  });

  describe('POST /api/movements - ENTRY', () => {
    it('should create ENTRY movement and increase stock', async () => {
      const initialStock = await prisma.productLocation.findUnique({
        where: { id: productLocationId },
      });

      const res = await request(app)
        .post('/api/movements')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          type: 'ENTRY',
          quantity: 5,
          productLocationId,
          notes: 'Test entry',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.type).toBe('ENTRY');
      expect(res.body.data.quantity).toBe(5);

      const updatedStock = await prisma.productLocation.findUnique({
        where: { id: productLocationId },
      });
      expect(updatedStock?.currentStock).toBe(initialStock!.currentStock + 5);
    });
  });

  describe('POST /api/movements - EXIT', () => {
    it('should create EXIT movement with sufficient stock', async () => {
      const initialStock = await prisma.productLocation.findUnique({
        where: { id: productLocationId },
      });

      const res = await request(app)
        .post('/api/movements')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          type: 'EXIT',
          quantity: 3,
          productLocationId,
          notes: 'Test exit',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.type).toBe('EXIT');
      expect(res.body.data.quantity).toBe(3);

      const updatedStock = await prisma.productLocation.findUnique({
        where: { id: productLocationId },
      });
      expect(updatedStock?.currentStock).toBe(initialStock!.currentStock - 3);
    });

    it('should return 400 for insufficient stock', async () => {
      const res = await request(app)
        .post('/api/movements')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          type: 'EXIT',
          quantity: 999,
          productLocationId,
          notes: 'Too much',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toContain('Insufficient stock');

      const stock = await prisma.productLocation.findUnique({
        where: { id: productLocationId },
      });
      expect(stock?.currentStock).toBe(10);
    });
  });

  describe('POST /api/movements - ADJUSTMENT', () => {
    it('should create positive ADJUSTMENT movement', async () => {
      const initialStock = await prisma.productLocation.findUnique({
        where: { id: productLocationId },
      });

      const res = await request(app)
        .post('/api/movements')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          type: 'ADJUSTMENT',
          quantity: 7,
          productLocationId,
          notes: 'Positive adjustment',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.type).toBe('ADJUSTMENT');
      expect(res.body.data.quantity).toBe(7);

      const updatedStock = await prisma.productLocation.findUnique({
        where: { id: productLocationId },
      });
      expect(updatedStock?.currentStock).toBe(initialStock!.currentStock + 7);
    });

    it('should create negative ADJUSTMENT movement', async () => {
      const initialStock = await prisma.productLocation.findUnique({
        where: { id: productLocationId },
      });

      const res = await request(app)
        .post('/api/movements')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          type: 'ADJUSTMENT',
          quantity: -3,
          productLocationId,
          notes: 'Negative adjustment',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.type).toBe('ADJUSTMENT');
      expect(res.body.data.quantity).toBe(-3);

      const updatedStock = await prisma.productLocation.findUnique({
        where: { id: productLocationId },
      });
      expect(updatedStock?.currentStock).toBe(initialStock!.currentStock - 3);
    });

    it('should return 400 for negative adjustment exceeding stock', async () => {
      const res = await request(app)
        .post('/api/movements')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          type: 'ADJUSTMENT',
          quantity: -999,
          productLocationId,
          notes: 'Too negative',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toContain('negative stock');
    });
  });

  describe('POST /api/movements - TRANSFER', () => {
    it('should create TRANSFER movement between locations', async () => {
      const sourceInitial = await prisma.productLocation.findUnique({
        where: { id: productLocationId },
      });
      const targetInitial = await prisma.productLocation.findUnique({
        where: { id: targetProductLocationId },
      });

      const res = await request(app)
        .post('/api/movements')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          type: 'TRANSFER',
          quantity: 4,
          sourceProductLocationId: productLocationId,
          targetProductLocationId,
          notes: 'Transfer test',
        });

      expect(res.status).toBe(201);
      expect(res.body.data).toHaveProperty('exitMovement');
      expect(res.body.data).toHaveProperty('entryMovement');
      expect(res.body.data.exitMovement.type).toBe('TRANSFER');
      expect(res.body.data.entryMovement.type).toBe('TRANSFER');

      const sourceUpdated = await prisma.productLocation.findUnique({
        where: { id: productLocationId },
      });
      expect(sourceUpdated?.currentStock).toBe(sourceInitial!.currentStock - 4);

      const targetUpdated = await prisma.productLocation.findUnique({
        where: { id: targetProductLocationId },
      });
      expect(targetUpdated?.currentStock).toBe(targetInitial!.currentStock + 4);
    });

    it('should return 400 for transfer with insufficient stock', async () => {
      const res = await request(app)
        .post('/api/movements')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          type: 'TRANSFER',
          quantity: 999,
          sourceProductLocationId: productLocationId,
          targetProductLocationId,
          notes: 'Too much transfer',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.message).toContain('Insufficient stock');

      const source = await prisma.productLocation.findUnique({
        where: { id: productLocationId },
      });
      const target = await prisma.productLocation.findUnique({
        where: { id: targetProductLocationId },
      });
      expect(source?.currentStock).toBe(10);
      expect(target?.currentStock).toBe(15);
    });
  });

  describe('Movement Immutability', () => {
    it('should not allow PUT on movements', async () => {
      const movement = await prisma.movement.create({
        data: {
          type: 'ENTRY',
          quantity: 5,
          productLocationId,
          userId,
        },
      });

      const res = await request(app)
        .put(`/api/movements/${movement.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: 10 });

      expect(res.status).toBe(404);
      expect(res.body.error.message).toContain('not found');
    });

    it('should not allow DELETE on movements', async () => {
      const movement = await prisma.movement.create({
        data: {
          type: 'ENTRY',
          quantity: 5,
          productLocationId,
          userId,
        },
      });

      const res = await request(app)
        .delete(`/api/movements/${movement.id}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(404);
      expect(res.body.error.message).toContain('not found');
    });
  });

  describe('GET /api/movements', () => {
    it('should list all movements', async () => {
      await prisma.movement.create({
        data: {
          type: 'ENTRY',
          quantity: 5,
          productLocationId,
          userId,
        },
      });

      const res = await request(app)
        .get('/api/movements')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should filter movements by type', async () => {
      await prisma.movement.create({
        data: {
          type: 'ENTRY',
          quantity: 5,
          productLocationId,
          userId,
        },
      });

      await prisma.movement.create({
        data: {
          type: 'EXIT',
          quantity: 2,
          productLocationId,
          userId,
        },
      });

      const res = await request(app)
        .get('/api/movements?type=ENTRY')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeInstanceOf(Array);
      expect(res.body.data.every((m: any) => m.type === 'ENTRY')).toBe(true);
    });
  });

  describe('GET /api/movements/:id', () => {
    it('should get single movement with relations', async () => {
      const movement = await prisma.movement.create({
        data: {
          type: 'ENTRY',
          quantity: 5,
          productLocationId,
          userId,
          notes: 'Test movement',
        },
      });

      const res = await request(app)
        .get(`/api/movements/${movement.id}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.id).toBe(movement.id);
      expect(res.body.data.type).toBe('ENTRY');
      expect(res.body.data).toHaveProperty('productLocation');
      expect(res.body.data).toHaveProperty('user');
    });
  });
});
