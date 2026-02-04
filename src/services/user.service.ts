import bcrypt from 'bcryptjs';
import prisma from '../utils/prisma';
import { AppError } from '../utils/AppError';
import { CreateUserInput, UpdateUserInput } from '../schemas/user.schema';

export const userService = {
  /**
   * Find all users (without passwords)
   */
  async findAll() {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    return users;
  },

  /**
   * Find user by ID (without password)
   */
  async findById(id: number) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  },

  /**
   * Create a new user with specified role
   */
  async create(data: CreateUserInput) {
    // Check if user with same email already exists
    const existing = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existing) {
      throw new AppError('User with this email already exists', 409);
    }

    // Generate a temporary password (should be changed by user on first login)
    const tempPassword = Math.random().toString(36).slice(-12);
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        password: hashedPassword,
        role: data.role,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return {
      ...user,
      tempPassword, // Return temp password only on creation
    };
  },

  /**
   * Update a user (name, email, role)
   */
  async update(id: number, data: UpdateUserInput) {
    // Verify user exists
    await this.findById(id);

    // If updating email, check for duplicates
    if (data.email) {
      const existing = await prisma.user.findUnique({
        where: { email: data.email },
      });

      if (existing && existing.id !== id) {
        throw new AppError('User with this email already exists', 409);
      }
    }

    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  },

  /**
   * Delete a user
   * Prevents deletion if user has movements
   */
  async delete(id: number) {
    // Verify user exists
    await this.findById(id);

    // Check if user has movements
    const movementsCount = await prisma.movement.count({
      where: { userId: id },
    });

    if (movementsCount > 0) {
      throw new AppError(
        `Cannot delete user with ${movementsCount} movement(s)`,
        400
      );
    }

    return await prisma.user.delete({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  },
};
