import prisma from '../utils/prisma';
import { AppError } from '../utils/AppError';
import { CreateProductInput, UpdateProductInput } from '../schemas/product.schema';
import { Prisma } from '@prisma/client';

interface FindAllFilters {
  categoryId?: string;
  supplierId?: string;
  search?: string;
}

export const productService = {
  /**
   * Find all products with optional filters
   */
  async findAll(filters: FindAllFilters = {}) {
    const { categoryId, supplierId, search } = filters;
    const where: Prisma.ProductWhereInput = {};

    if (categoryId) {
      where.categoryId = parseInt(categoryId, 10);
    }

    if (supplierId) {
      where.supplierId = parseInt(supplierId, 10);
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    return await prisma.product.findMany({
      where,
      include: {
        category: { select: { id: true, name: true } },
        supplier: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  },

  /**
   * Find product by ID with productLocations
   */
  async findById(id: number) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        productLocations: {
          include: {
            location: { select: { id: true, name: true } },
          },
        },
        category: { select: { id: true, name: true } },
        supplier: { select: { id: true, name: true } },
      },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    return product;
  },

  /**
   * Create a new product
   */
  async create(data: CreateProductInput) {
    // Check if SKU already exists
    const existingSku = await prisma.product.findUnique({
      where: { sku: data.sku },
    });

    if (existingSku) {
      throw new AppError('Product with this SKU already exists', 400);
    }

    // Verify categoryId exists
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    // Verify supplierId exists (if provided)
    if (data.supplierId) {
      const supplier = await prisma.supplier.findUnique({
        where: { id: data.supplierId },
      });

      if (!supplier) {
        throw new AppError('Supplier not found', 404);
      }
    }

    return await prisma.product.create({
      data,
      include: {
        category: { select: { id: true, name: true } },
        supplier: { select: { id: true, name: true } },
      },
    });
  },

  /**
   * Update a product
   */
  async update(id: number, data: UpdateProductInput) {
    // Verify product exists
    await this.findById(id);

    // If updating SKU, check for duplicates
    if (data.sku) {
      const existingSku = await prisma.product.findUnique({
        where: { sku: data.sku },
      });

      if (existingSku && existingSku.id !== id) {
        throw new AppError('Product with this SKU already exists', 400);
      }
    }

    // Verify categoryId exists (if provided)
    if (data.categoryId) {
      const category = await prisma.category.findUnique({
        where: { id: data.categoryId },
      });

      if (!category) {
        throw new AppError('Category not found', 404);
      }
    }

    // Verify supplierId exists (if provided)
    if (data.supplierId) {
      const supplier = await prisma.supplier.findUnique({
        where: { id: data.supplierId },
      });

      if (!supplier) {
        throw new AppError('Supplier not found', 404);
      }
    }

    return await prisma.product.update({
      where: { id },
      data,
      include: {
        category: { select: { id: true, name: true } },
        supplier: { select: { id: true, name: true } },
      },
    });
  },

  /**
   * Delete a product
   * Prevents deletion if product has stock in any location
   */
  async delete(id: number) {
    // Verify product exists
    await this.findById(id);

    // Check if product has stock in any location
    const productLocations = await prisma.productLocation.findMany({
      where: { productId: id },
    });

    const hasStock = productLocations.some((pl) => pl.currentStock > 0);

    if (hasStock) {
      throw new AppError('Cannot delete product with stock', 400);
    }

    // Delete all productLocations (even with 0 stock) before deleting product
    await prisma.productLocation.deleteMany({
      where: { productId: id },
    });

    return await prisma.product.delete({
      where: { id },
    });
  },
};
