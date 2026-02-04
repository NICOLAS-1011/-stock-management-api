import { Router } from 'express';
import {
  getAllProductLocations,
  getProductLocationById,
  createProductLocation,
  updateProductLocation,
  deleteProductLocation,
} from '../controllers/productLocation.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate';
import { createProductLocationSchema, updateProductLocationSchema } from '../schemas/productLocation.schema';

const router = Router();

router.get('/', authenticate, getAllProductLocations);
router.get('/:id', authenticate, getProductLocationById);
router.post('/', authenticate, authorize('ADMIN'), validate(createProductLocationSchema), createProductLocation);
router.put('/:id', authenticate, authorize('ADMIN'), validate(updateProductLocationSchema), updateProductLocation);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteProductLocation);

export default router;
