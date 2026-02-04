import { Request, Response, NextFunction } from 'express';
import { supplierService } from '../services/supplier.service';
import { CreateSupplierInput, UpdateSupplierInput } from '../schemas/supplier.schema';

export const getAllSuppliers = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const suppliers = await supplierService.findAll();
    res.status(200).json({
      message: 'Suppliers retrieved successfully',
      data: suppliers,
    });
  } catch (error) {
    next(error);
  }
};

export const getSupplierById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const supplier = await supplierService.findById(parseInt(id, 10));

    res.status(200).json({
      message: 'Supplier retrieved successfully',
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

export const createSupplier = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data: CreateSupplierInput = req.body;
    const supplier = await supplierService.create(data);

    res.status(201).json({
      message: 'Supplier created successfully',
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

export const updateSupplier = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const data: UpdateSupplierInput = req.body;
    const supplier = await supplierService.update(parseInt(id, 10), data);

    res.status(200).json({
      message: 'Supplier updated successfully',
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteSupplier = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const supplier = await supplierService.delete(parseInt(id, 10));

    res.status(200).json({
      message: 'Supplier deleted successfully',
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};
