import { Request, Response, NextFunction } from 'express';
import { productLocationService } from '../services/productLocation.service';
import { CreateProductLocationInput, UpdateProductLocationInput } from '../schemas/productLocation.schema';

export const getAllProductLocations = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { productId, locationId, lowStock } = req.query;
    const productLocations = await productLocationService.findAll({
      productId: productId as string,
      locationId: locationId as string,
      lowStock: lowStock as string,
    });

    res.status(200).json({
      message: 'Product locations retrieved successfully',
      data: productLocations,
    });
  } catch (error) {
    next(error);
  }
};

export const getProductLocationById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const productLocation = await productLocationService.findById(parseInt(id, 10));

    res.status(200).json({
      message: 'Product location retrieved successfully',
      data: productLocation,
    });
  } catch (error) {
    next(error);
  }
};

export const createProductLocation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data: CreateProductLocationInput = req.body;
    const productLocation = await productLocationService.create(data);

    res.status(201).json({
      message: 'Product location created successfully',
      data: productLocation,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProductLocation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const data: UpdateProductLocationInput = req.body;
    const productLocation = await productLocationService.update(parseInt(id, 10), data);

    res.status(200).json({
      message: 'Product location updated successfully',
      data: productLocation,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProductLocation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const productLocation = await productLocationService.delete(parseInt(id, 10));

    res.status(200).json({
      message: 'Product location deleted successfully',
      data: productLocation,
    });
  } catch (error) {
    next(error);
  }
};
