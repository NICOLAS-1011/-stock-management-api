import { Request, Response, NextFunction } from 'express';
import { locationService } from '../services/location.service';
import { CreateLocationInput, UpdateLocationInput } from '../schemas/location.schema';

export const getAllLocations = async (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const locations = await locationService.findAll();
    res.status(200).json({
      message: 'Locations retrieved successfully',
      data: locations,
    });
  } catch (error) {
    next(error);
  }
};

export const getLocationById = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const location = await locationService.findById(parseInt(id, 10));

    res.status(200).json({
      message: 'Location retrieved successfully',
      data: location,
    });
  } catch (error) {
    next(error);
  }
};

export const createLocation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const data: CreateLocationInput = req.body;
    const location = await locationService.create(data);

    res.status(201).json({
      message: 'Location created successfully',
      data: location,
    });
  } catch (error) {
    next(error);
  }
};

export const updateLocation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const data: UpdateLocationInput = req.body;
    const location = await locationService.update(parseInt(id, 10), data);

    res.status(200).json({
      message: 'Location updated successfully',
      data: location,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteLocation = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const location = await locationService.delete(parseInt(id, 10));

    res.status(200).json({
      message: 'Location deleted successfully',
      data: location,
    });
  } catch (error) {
    next(error);
  }
};
