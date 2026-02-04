import { Request, Response, NextFunction } from 'express';
import { productService } from '../services/product.service';
import { CreateProductInput, UpdateProductInput } from '../schemas/product.schema';

export const getAllProducts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { categoryId, supplierId, search } = req.query;
    const products = await productService.findAll({
      categoryId: categoryId as string,
      supplierId: supplierId as string,
      search: search as string,
    });

    res.status(200).json({
      message: 'Products retrieved successfully',
      data: products,
    });
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const product = await productService.findById(parseInt(id, 10));

    res.status(200).json({
      message: 'Product retrieved successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data: CreateProductInput = req.body;
    const product = await productService.create(data);

    res.status(201).json({
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const data: UpdateProductInput = req.body;
    const product = await productService.update(parseInt(id, 10), data);

    res.status(200).json({
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const product = await productService.delete(parseInt(id, 10));

    res.status(200).json({
      message: 'Product deleted successfully',
      data: product,
    });
  } catch (error) {
    next(error);
  }
};
