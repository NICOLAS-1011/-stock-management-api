import prisma from '../utils/prisma';
import { AppError } from '../utils/AppError';
import { CreateSupplierInput, UpdateSupplierInput } from '../schemas/supplier.schema';

export const supplierService = {
  /**
   * Find all suppliers
   */
  async findAll() {
    return await prisma.supplier.findMany({
      orderBy: { createdAt: 'desc' },
    });
  },

  /**
   * Find supplier by ID
   */
  async findById(id: number) {
    const supplier = await prisma.supplier.findUnique({
      where: { id },
    });

    if (!supplier) {
      throw new AppError('Supplier not found', 404);
    }

    return supplier;
  },

  /**
   * Create a new supplier
   */
  async create(data: CreateSupplierInput) {
    return await prisma.supplier.create({
      data,
    });
  },

  /**
   * Update a supplier
   */
  async update(id: number, data: UpdateSupplierInput) {
    // Verify supplier exists
    await this.findById(id);

    return await prisma.supplier.update({
      where: { id },
      data,
    });
  },

  /**
   * Delete a supplier
   * Prevents deletion if supplier has products
   */
  async delete(id: number) {
    // Verify supplier exists
    await this.findById(id);

    // Check if supplier has products
    const productsCount = await prisma.product.count({
      where: { supplierId: id },
    });

    if (productsCount > 0) {
      throw new AppError(
        `Cannot delete supplier with ${productsCount} product(s)`,
        409
      );
    }

    return await prisma.supplier.delete({
      where: { id },
    });
  },
};
