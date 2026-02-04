import prisma from '../utils/prisma';
import { AppError } from '../utils/AppError';
import { CreateCategoryInput, UpdateCategoryInput } from '../schemas/category.schema';

export const categoryService = {
  /**
   * Find all categories
   */
  async findAll() {
    return await prisma.category.findMany({
      orderBy: { createdAt: 'desc' },
    });
  },

  /**
   * Find category by ID
   */
  async findById(id: number) {
    const category = await prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    return category;
  },

  /**
   * Create a new category
   */
  async create(data: CreateCategoryInput) {
    // Check if category with same name already exists
    const existing = await prisma.category.findUnique({
      where: { name: data.name },
    });

    if (existing) {
      throw new AppError('Category with this name already exists', 400);
    }

    return await prisma.category.create({
      data,
    });
  },

  /**
   * Update a category
   */
  async update(id: number, data: UpdateCategoryInput) {
    // Verify category exists
    await this.findById(id);

    // If updating name, check for duplicates
    if (data.name) {
      const existing = await prisma.category.findUnique({
        where: { name: data.name },
      });

      if (existing && existing.id !== id) {
        throw new AppError('Category with this name already exists', 400);
      }
    }

    return await prisma.category.update({
      where: { id },
      data,
    });
  },

  /**
   * Delete a category
   * Prevents deletion if category has products
   */
  async delete(id: number) {
    // Verify category exists
    await this.findById(id);

    // Check if category has products
    const productsCount = await prisma.product.count({
      where: { categoryId: id },
    });

    if (productsCount > 0) {
      throw new AppError(
        `Cannot delete category with ${productsCount} product(s)`,
        409
      );
    }

    return await prisma.category.delete({
      where: { id },
    });
  },
};
