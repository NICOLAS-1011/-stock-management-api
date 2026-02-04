import { Router } from 'express';
import {
  getAllMovements,
  getMovementById,
  createMovement,
} from '../controllers/movement.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate';
import { createMovementSchema } from '../schemas/movement.schema';

const router = Router();

router.get('/', authenticate, getAllMovements);
router.get('/:id', authenticate, getMovementById);
router.post('/', authenticate, validate(createMovementSchema), createMovement);

export default router;
