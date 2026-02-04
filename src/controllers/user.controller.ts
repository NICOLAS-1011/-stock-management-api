import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/user.service';
import { CreateUserInput, UpdateUserInput } from '../schemas/user.schema';

export const getAllUsers = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const users = await userService.findAll();
    res.status(200).json({
      message: 'Users retrieved successfully',
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const user = await userService.findById(parseInt(id, 10));

    res.status(200).json({
      message: 'User retrieved successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const getCurrentUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: 'Unauthorized',
        message: 'No authenticated user',
      });
      return;
    }

    const user = await userService.findById(req.user.userId);

    res.status(200).json({
      message: 'Current user retrieved successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const createUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data: CreateUserInput = req.body;
    const result = await userService.create(data);

    res.status(201).json({
      message: 'User created successfully',
      data: {
        id: result.id,
        email: result.email,
        name: result.name,
        role: result.role,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
      },
      tempPassword: result.tempPassword,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const data: UpdateUserInput = req.body;
    const user = await userService.update(parseInt(id, 10), data);

    res.status(200).json({
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const user = await userService.delete(parseInt(id, 10));

    res.status(200).json({
      message: 'User deleted successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
