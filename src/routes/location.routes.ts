import { Router } from 'express';
import {
  getAllLocations,
  getLocationById,
  createLocation,
  updateLocation,
  deleteLocation,
} from '../controllers/location.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate';
import { createLocationSchema, updateLocationSchema } from '../schemas/location.schema';

const router = Router();

router.get('/', authenticate, getAllLocations);
router.get('/:id', authenticate, getLocationById);
router.post('/', authenticate, authorize('ADMIN'), validate(createLocationSchema), createLocation);
router.put('/:id', authenticate, authorize('ADMIN'), validate(updateLocationSchema), updateLocation);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteLocation);

export default router;
