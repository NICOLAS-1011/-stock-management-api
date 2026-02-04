import { Request, Response, NextFunction } from 'express';
import { categoryService } from '../services/category.service';
import { CreateCategoryInput, UpdateCategoryInput } from '../schemas/category.schema';

export const getAllCategories = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const categories = await categoryService.findAll();
    res.status(200).json({
      message: 'Categories retrieved successfully',
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const category = await categoryService.findById(parseInt(id, 10));

    res.status(200).json({
      message: 'Category retrieved successfully',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data: CreateCategoryInput = req.body;
    const category = await categoryService.create(data);

    res.status(201).json({
      message: 'Category created successfully',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const data: UpdateCategoryInput = req.body;
    const category = await categoryService.update(parseInt(id, 10), data);

    res.status(200).json({
      message: 'Category updated successfully',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const category = await categoryService.delete(parseInt(id, 10));

    res.status(200).json({
      message: 'Category deleted successfully',
      data: category,
    });
  } catch (error) {
    next(error);
  }
};
