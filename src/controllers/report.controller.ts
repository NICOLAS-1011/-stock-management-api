import { Request, Response, NextFunction } from 'express';
import { reportService } from '../services/report.service';

export const getLowStock = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const lowStockItems = await reportService.getLowStock();

    res.status(200).json({
      message: 'Low stock report retrieved successfully',
      data: lowStockItems,
    });
  } catch (error) {
    next(error);
  }
};

export const getMovementHistory = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { productId, locationId, type, fromDate, toDate, limit, offset } =
      req.query;

    const movements = await reportService.getMovementHistory({
      productId: productId as string,
      locationId: locationId as string,
      type: type as string,
      fromDate: fromDate as string,
      toDate: toDate as string,
      limit: limit as string,
      offset: offset as string,
    });

    res.status(200).json({
      message: 'Movement history retrieved successfully',
      data: movements,
    });
  } catch (error) {
    next(error);
  }
};

export const getInventoryValue = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const inventoryValue = await reportService.getInventoryValue();

    res.status(200).json({
      message: 'Inventory value report retrieved successfully',
      data: inventoryValue,
    });
  } catch (error) {
    next(error);
  }
};
