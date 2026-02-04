import prisma from '../utils/prisma';
import { AppError } from '../utils/AppError';
import { CreateLocationInput, UpdateLocationInput } from '../schemas/location.schema';

export const locationService = {
  /**
   * Find all locations
   */
  async findAll() {
    return await prisma.location.findMany({
      orderBy: { createdAt: 'desc' },
    });
  },

  /**
   * Find location by ID
   */
  async findById(id: number) {
    const location = await prisma.location.findUnique({
      where: { id },
    });

    if (!location) {
      throw new AppError('Location not found', 404);
    }

    return location;
  },

  /**
   * Create a new location
   */
  async create(data: CreateLocationInput) {
    // Check if location with same name already exists
    const existing = await prisma.location.findUnique({
      where: { name: data.name },
    });

    if (existing) {
      throw new AppError('Location with this name already exists', 400);
    }

    return await prisma.location.create({
      data,
    });
  },

  /**
   * Update a location
   */
  async update(id: number, data: UpdateLocationInput) {
    // Verify location exists
    await this.findById(id);

    // If updating name, check for duplicates
    if (data.name) {
      const existing = await prisma.location.findUnique({
        where: { name: data.name },
      });

      if (existing && existing.id !== id) {
        throw new AppError('Location with this name already exists', 400);
      }
    }

    return await prisma.location.update({
      where: { id },
      data,
    });
  },

  /**
   * Delete a location
   * Prevents deletion if location has ProductLocations
   */
  async delete(id: number) {
    // Verify location exists
    await this.findById(id);

    // Check if location has ProductLocations
    const productLocationsCount = await prisma.productLocation.count({
      where: { locationId: id },
    });

    if (productLocationsCount > 0) {
      throw new AppError(
        `Cannot delete location with ${productLocationsCount} product location(s)`,
        409
      );
    }

    return await prisma.location.delete({
      where: { id },
    });
  },
};
