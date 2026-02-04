import { Router } from 'express';
import {
  getAllUsers,
  getUserById,
  getCurrentUser,
  createUser,
  updateUser,
  deleteUser,
} from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate';
import { createUserSchema, updateUserSchema } from '../schemas/user.schema';

const router = Router();

router.get('/me', authenticate, getCurrentUser);
router.get('/', authenticate, authorize('ADMIN'), getAllUsers);
router.get('/:id', authenticate, authorize('ADMIN'), getUserById);
router.post('/', authenticate, authorize('ADMIN'), validate(createUserSchema), createUser);
router.put('/:id', authenticate, authorize('ADMIN'), validate(updateUserSchema), updateUser);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteUser);

export default router;
