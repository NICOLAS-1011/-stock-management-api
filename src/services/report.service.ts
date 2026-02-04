import prisma from '../utils/prisma';
import { Prisma, MovementType } from '@prisma/client';

interface MovementHistoryFilters {
  productId?: string;
  locationId?: string;
  type?: string;
  fromDate?: string;
  toDate?: string;
  limit?: string;
  offset?: string;
}

export const reportService = {
  async getLowStock() {
    // Get all product locations with product and location details
    const productLocations = await prisma.productLocation.findMany({
      include: {
        product: { select: { id: true, name: true, sku: true } },
        location: { select: { id: true, name: true } },
      },
    });

    // Filter to only those where currentStock < minimumStock
    const lowStockItems = productLocations.filter(
      (pl) => pl.currentStock < pl.minimumStock
    );

    // Sort by deficit (most critical first)
    lowStockItems.sort(
      (a, b) =>
        (a.minimumStock - a.currentStock) -
        (b.minimumStock - b.currentStock)
    );

    return lowStockItems;
  },

  async getMovementHistory(filters: MovementHistoryFilters = {}) {
    const {
      productId,
      locationId,
      type,
      fromDate,
      toDate,
      limit = '50',
      offset = '0',
    } = filters;

    const where: Prisma.MovementWhereInput = {};

    // Filter by type
    if (type) {
      where.type = type as MovementType;
    }

    // Filter by date range
    if (fromDate || toDate) {
      where.createdAt = {};
      if (fromDate) {
        where.createdAt.gte = new Date(fromDate);
      }
      if (toDate) {
        where.createdAt.lte = new Date(toDate);
      }
    }

    // Filter by productId or locationId through productLocation
    if (productId || locationId) {
      where.productLocation = {};
      if (productId) {
        where.productLocation.productId = parseInt(productId, 10);
      }
      if (locationId) {
        where.productLocation.locationId = parseInt(locationId, 10);
      }
    }

    const movements = await prisma.movement.findMany({
      where,
      include: {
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
        user: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: parseInt(limit, 10),
      skip: parseInt(offset, 10),
    });

    return movements;
  },

  async getInventoryValue() {
    // Get all product locations with product and category details
    const productLocations = await prisma.productLocation.findMany({
      include: {
        product: {
          include: {
            category: { select: { id: true, name: true } },
          },
        },
        location: { select: { id: true, name: true } },
      },
    });

    // Calculate total value
    const total = productLocations.reduce((sum, pl) => {
      const itemValue =
        pl.currentStock * parseFloat(pl.product.price.toString());
      return sum + itemValue;
    }, 0);

    // Group by category
    const byCategory: Record<
      number,
      { categoryId: number; categoryName: string; value: number }
    > = {};
    productLocations.forEach((pl) => {
      const catId = pl.product.categoryId;
      if (!byCategory[catId]) {
        byCategory[catId] = {
          categoryId: catId,
          categoryName: pl.product.category.name,
          value: 0,
        };
      }
      const itemValue =
        pl.currentStock * parseFloat(pl.product.price.toString());
      byCategory[catId].value += itemValue;
    });

    // Group by location
    const byLocation: Record<
      number,
      { locationId: number; locationName: string; value: number }
    > = {};
    productLocations.forEach((pl) => {
      const locId = pl.locationId;
      if (!byLocation[locId]) {
        byLocation[locId] = {
          locationId: locId,
          locationName: pl.location.name,
          value: 0,
        };
      }
      const itemValue =
        pl.currentStock * parseFloat(pl.product.price.toString());
      byLocation[locId].value += itemValue;
    });

    return {
      total,
      byCategory: Object.values(byCategory),
      byLocation: Object.values(byLocation),
    };
  },
};
