import { Request, Response, NextFunction } from 'express';
import { movementService } from '../services/movement.service';
import { CreateMovementInput } from '../schemas/movement.schema';

export const getAllMovements = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { productLocationId, type, fromDate, toDate } = req.query;
    const movements = await movementService.findAll({
      productLocationId: productLocationId as string,
      type: type as string,
      fromDate: fromDate as string,
      toDate: toDate as string,
    });

    res.status(200).json({
      message: 'Movements retrieved successfully',
      data: movements,
    });
  } catch (error) {
    next(error);
  }
};

export const getMovementById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const movement = await movementService.findById(parseInt(id, 10));

    res.status(200).json({
      message: 'Movement retrieved successfully',
      data: movement,
    });
  } catch (error) {
    next(error);
  }
};

export const createMovement = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data: CreateMovementInput = req.body;
    const userId = req.user!.userId;

    let result;

    switch (data.type) {
      case 'ENTRY':
        result = await movementService.createEntry({
          productLocationId: data.productLocationId,
          quantity: data.quantity,
          userId,
          notes: data.notes,
        });
        break;

      case 'EXIT':
        result = await movementService.createExit({
          productLocationId: data.productLocationId,
          quantity: data.quantity,
          userId,
          notes: data.notes,
        });
        break;

      case 'ADJUSTMENT':
        result = await movementService.createAdjustment({
          productLocationId: data.productLocationId,
          quantity: data.quantity,
          userId,
          notes: data.notes,
        });
        break;

      case 'TRANSFER':
        result = await movementService.createTransfer({
          sourceProductLocationId: data.sourceProductLocationId,
          targetProductLocationId: data.targetProductLocationId,
          quantity: data.quantity,
          userId,
          notes: data.notes,
        });
        break;
    }

    res.status(201).json({
      message: `${data.type} movement created successfully`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
