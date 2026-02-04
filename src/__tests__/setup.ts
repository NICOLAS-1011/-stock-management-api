import prisma from '../utils/prisma';
import jwt from 'jsonwebtoken';

beforeEach(async () => {
  // Delete in reverse dependency order
  await prisma.movement.deleteMany({});
  await prisma.productLocation.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.category.deleteMany({});
  await prisma.location.deleteMany({});
  await prisma.supplier.deleteMany({});
  await prisma.user.deleteMany({
    where: {
      email: { not: 'admin@inventory.com' },
    },
  });
});

afterAll(async () => {
  await prisma.$disconnect();
});

export const generateTestToken = (userId: number, email: string, role: string): string => {
  const secret = process.env.JWT_SECRET || 'test-secret';
  return jwt.sign({ userId, email, role }, secret, { expiresIn: '24h' });
};

export const getAdminToken = async (): Promise<string> => {
  const admin = await prisma.user.findUnique({
    where: { email: 'admin@inventory.com' },
  });
  
  if (!admin) {
    throw new Error('Admin user not found. Run db:seed first.');
  }
  
  return generateTestToken(admin.id, admin.email, admin.role);
};

export const createTestUser = async (role: 'ADMIN' | 'USER' = 'USER'): Promise<{ userId: number; token: string }> => {
  const bcrypt = require('bcryptjs');
  const hashedPassword = await bcrypt.hash('Test123!', 10);
  
  const user = await prisma.user.create({
    data: {
      email: `test-${Date.now()}-${Math.random()}@test.com`,
      password: hashedPassword,
      name: 'Test User',
      role,
    },
  });
  
  const token = generateTestToken(user.id, user.email, user.role);
  return { userId: user.id, token };
};
