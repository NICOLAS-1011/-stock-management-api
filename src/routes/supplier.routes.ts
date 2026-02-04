import { Router } from 'express';
import {
  getAllSuppliers,
  getSupplierById,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} from '../controllers/supplier.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate';
import { createSupplierSchema, updateSupplierSchema } from '../schemas/supplier.schema';

const router = Router();

router.get('/', authenticate, getAllSuppliers);
router.get('/:id', authenticate, getSupplierById);
router.post('/', authenticate, authorize('ADMIN'), validate(createSupplierSchema), createSupplier);
router.put('/:id', authenticate, authorize('ADMIN'), validate(updateSupplierSchema), updateSupplier);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteSupplier);

export default router;
