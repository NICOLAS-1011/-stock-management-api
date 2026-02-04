import prisma from '../utils/prisma';
import { AppError } from '../utils/AppError';
import { CreateProductLocationInput, UpdateProductLocationInput } from '../schemas/productLocation.schema';
import { Prisma } from '@prisma/client';

interface FindAllFilters {
  productId?: string;
  locationId?: string;
  lowStock?: string;
}

export const productLocationService = {
  /**
   * Find all product locations with optional filters
   */
  async findAll(filters: FindAllFilters = {}) {
    const { productId, locationId, lowStock } = filters;
    const where: Prisma.ProductLocationWhereInput = {};

    if (productId) {
      where.productId = parseInt(productId, 10);
    }

    if (locationId) {
      where.locationId = parseInt(locationId, 10);
    }

    const productLocations = await prisma.productLocation.findMany({
      where,
      include: {
        product: { select: { id: true, name: true, sku: true } },
        location: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Filter by lowStock in code (currentStock < minimumStock)
    if (lowStock === 'true') {
      return productLocations.filter((pl) => pl.currentStock < pl.minimumStock);
    }

    return productLocations;
  },

  /**
   * Find product location by ID
   */
  async findById(id: number) {
    const productLocation = await prisma.productLocation.findUnique({
      where: { id },
      include: {
        product: { select: { id: true, name: true, sku: true } },
        location: { select: { id: true, name: true } },
      },
    });

    if (!productLocation) {
      throw new AppError('Product location not found', 404);
    }

    return productLocation;
  },

  /**
   * Create a new product location
   * Validates uniqueness of (productId, locationId) combination
   */
  async create(data: CreateProductLocationInput) {
    // Verify productId exists
    const product = await prisma.product.findUnique({
      where: { id: data.productId },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    // Verify locationId exists
    const location = await prisma.location.findUnique({
      where: { id: data.locationId },
    });

    if (!location) {
      throw new AppError('Location not found', 404);
    }

    // Check if combination already exists
    const existing = await prisma.productLocation.findFirst({
      where: {
        productId: data.productId,
        locationId: data.locationId,
      },
    });

    if (existing) {
      throw new AppError('Product already assigned to this location', 400);
    }

    // Create with defaults: currentStock = 0, minimumStock from data or 0
    return await prisma.productLocation.create({
      data: {
        productId: data.productId,
        locationId: data.locationId,
        currentStock: 0,
        minimumStock: data.minimumStock ?? 0,
      },
      include: {
        product: { select: { id: true, name: true, sku: true } },
        location: { select: { id: true, name: true } },
      },
    });
  },

  /**
   * Update a product location
   * ONLY allows updating minimumStock (currentStock is updated via movements)
   */
  async update(id: number, data: UpdateProductLocationInput) {
    // Verify product location exists
    await this.findById(id);

    // CRITICAL: Only allow updating minimumStock
    const updateData: Prisma.ProductLocationUpdateInput = {
      minimumStock: data.minimumStock,
    };

    return await prisma.productLocation.update({
      where: { id },
      data: updateData,
      include: {
        product: { select: { id: true, name: true, sku: true } },
        location: { select: { id: true, name: true } },
      },
    });
  },

  /**
   * Delete a product location
   * Only allowed if currentStock = 0
   */
  async delete(id: number) {
    // Verify product location exists
    const productLocation = await this.findById(id);

    // Check if stock is 0
    if (productLocation.currentStock > 0) {
      throw new AppError('Cannot delete product location with stock', 400);
    }

    return await prisma.productLocation.delete({
      where: { id },
    });
  },
};
