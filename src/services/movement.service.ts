import prisma from '../utils/prisma';
import { AppError } from '../utils/AppError';
import { Prisma, MovementType } from '@prisma/client';

interface FindAllFilters {
  productLocationId?: string;
  type?: string;
  fromDate?: string;
  toDate?: string;
}

interface CreateEntryInput {
  productLocationId: number;
  quantity: number;
  userId: number;
  notes?: string;
}

interface CreateExitInput {
  productLocationId: number;
  quantity: number;
  userId: number;
  notes?: string;
}

interface CreateAdjustmentInput {
  productLocationId: number;
  quantity: number;
  userId: number;
  notes?: string;
}

interface CreateTransferInput {
  sourceProductLocationId: number;
  targetProductLocationId: number;
  quantity: number;
  userId: number;
  notes?: string;
}

const movementInclude = {
  productLocation: {
    include: {
      product: { select: { id: true, name: true, sku: true } },
      location: { select: { id: true, name: true } },
    },
  },
  targetProductLocation: {
    include: {
      product: { select: { id: true, name: true, sku: true } },
      location: { select: { id: true, name: true } },
    },
  },
  user: { select: { id: true, name: true, email: true } },
};

export const movementService = {
  async findAll(filters: FindAllFilters = {}) {
    const { productLocationId, type, fromDate, toDate } = filters;
    const where: Prisma.MovementWhereInput = {};

    if (productLocationId) {
      where.productLocationId = parseInt(productLocationId, 10);
    }

    if (type) {
      where.type = type as MovementType;
    }

    if (fromDate || toDate) {
      where.createdAt = {};
      if (fromDate) {
        where.createdAt.gte = new Date(fromDate);
      }
      if (toDate) {
        where.createdAt.lte = new Date(toDate);
      }
    }

    return await prisma.movement.findMany({
      where,
      include: movementInclude,
      orderBy: { createdAt: 'desc' },
    });
  },

  async findById(id: number) {
    const movement = await prisma.movement.findUnique({
      where: { id },
      include: movementInclude,
    });

    if (!movement) {
      throw new AppError('Movement not found', 404);
    }

    return movement;
  },

  async createEntry(input: CreateEntryInput) {
    const { productLocationId, quantity, userId, notes } = input;

    if (quantity <= 0) {
      throw new AppError('Quantity must be positive', 400);
    }

    // Verify productLocation exists
    const productLocation = await prisma.productLocation.findUnique({
      where: { id: productLocationId },
    });

    if (!productLocation) {
      throw new AppError('Product location not found', 404);
    }

    return await prisma.$transaction(async (tx) => {
      // 1. Create movement
      const movement = await tx.movement.create({
        data: {
          type: 'ENTRY',
          quantity,
          productLocationId,
          userId,
          notes,
        },
      });

      // 2. Update stock
      await tx.productLocation.update({
        where: { id: productLocationId },
        data: {
          currentStock: { increment: quantity },
        },
      });

      // 3. Return movement with includes
      return await tx.movement.findUnique({
        where: { id: movement.id },
        include: movementInclude,
      });
    });
  },

  async createExit(input: CreateExitInput) {
    const { productLocationId, quantity, userId, notes } = input;

    if (quantity <= 0) {
      throw new AppError('Quantity must be positive', 400);
    }

    return await prisma.$transaction(async (tx) => {
      // 1. Get current stock with lock
      const productLocation = await tx.productLocation.findUnique({
        where: { id: productLocationId },
      });

      if (!productLocation) {
        throw new AppError('Product location not found', 404);
      }

      // 2. Validate sufficient stock
      if (productLocation.currentStock < quantity) {
        throw new AppError('Insufficient stock', 400);
      }

      // 3. Create movement
      const movement = await tx.movement.create({
        data: {
          type: 'EXIT',
          quantity,
          productLocationId,
          userId,
          notes,
        },
      });

      // 4. Update stock
      await tx.productLocation.update({
        where: { id: productLocationId },
        data: {
          currentStock: { decrement: quantity },
        },
      });

      // 5. Return movement with includes
      return await tx.movement.findUnique({
        where: { id: movement.id },
        include: movementInclude,
      });
    });
  },

  async createAdjustment(input: CreateAdjustmentInput) {
    const { productLocationId, quantity, userId, notes } = input;

    if (quantity === 0) {
      throw new AppError('Adjustment quantity cannot be zero', 400);
    }

    return await prisma.$transaction(async (tx) => {
      // 1. Get current stock
      const productLocation = await tx.productLocation.findUnique({
        where: { id: productLocationId },
      });

      if (!productLocation) {
        throw new AppError('Product location not found', 404);
      }

      // 2. If negative adjustment, validate won't go negative
      if (quantity < 0 && productLocation.currentStock + quantity < 0) {
        throw new AppError('Adjustment would result in negative stock', 400);
      }

      // 3. Create movement
      const movement = await tx.movement.create({
        data: {
          type: 'ADJUSTMENT',
          quantity,
          productLocationId,
          userId,
          notes,
        },
      });

      // 4. Update stock (increment handles both + and -)
      await tx.productLocation.update({
        where: { id: productLocationId },
        data: {
          currentStock: { increment: quantity },
        },
      });

      // 5. Return movement with includes
      return await tx.movement.findUnique({
        where: { id: movement.id },
        include: movementInclude,
      });
    });
  },

  async createTransfer(input: CreateTransferInput) {
    const { sourceProductLocationId, targetProductLocationId, quantity, userId, notes } = input;

    if (quantity <= 0) {
      throw new AppError('Quantity must be positive', 400);
    }

    if (sourceProductLocationId === targetProductLocationId) {
      throw new AppError('Source and target locations must be different', 400);
    }

    return await prisma.$transaction(async (tx) => {
      // 1. Validate source has stock and get location info
      const source = await tx.productLocation.findUnique({
        where: { id: sourceProductLocationId },
        include: { location: { select: { name: true } } },
      });

      if (!source) {
        throw new AppError('Source product location not found', 404);
      }

      if (source.currentStock < quantity) {
        throw new AppError('Insufficient stock in source location', 400);
      }

      // 2. Validate target exists and get location info
      const target = await tx.productLocation.findUnique({
        where: { id: targetProductLocationId },
        include: { location: { select: { name: true } } },
      });

      if (!target) {
        throw new AppError('Target product location not found', 404);
      }

      // 3. Create EXIT movement from source (with reference to target)
      const exitMovement = await tx.movement.create({
        data: {
          type: 'TRANSFER',
          quantity,
          productLocationId: sourceProductLocationId,
          targetProductLocationId: targetProductLocationId,
          userId,
          notes: notes ? `Transfer to ${target.location.name}: ${notes}` : `Transfer to ${target.location.name}`,
        },
      });

      // 4. Create ENTRY movement to target (with reference to source)
      const entryMovement = await tx.movement.create({
        data: {
          type: 'TRANSFER',
          quantity,
          productLocationId: targetProductLocationId,
          targetProductLocationId: sourceProductLocationId,
          userId,
          notes: notes ? `Transfer from ${source.location.name}: ${notes}` : `Transfer from ${source.location.name}`,
        },
      });

      // 5. Update source stock (decrement)
      await tx.productLocation.update({
        where: { id: sourceProductLocationId },
        data: {
          currentStock: { decrement: quantity },
        },
      });

      // 6. Update target stock (increment)
      await tx.productLocation.update({
        where: { id: targetProductLocationId },
        data: {
          currentStock: { increment: quantity },
        },
      });

      // 7. Return both movements with includes
      const [exitWithIncludes, entryWithIncludes] = await Promise.all([
        tx.movement.findUnique({
          where: { id: exitMovement.id },
          include: movementInclude,
        }),
        tx.movement.findUnique({
          where: { id: entryMovement.id },
          include: movementInclude,
        }),
      ]);

      return {
        exitMovement: exitWithIncludes,
        entryMovement: entryWithIncludes,
      };
    });
  },
};
