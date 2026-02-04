import { Router } from 'express';
import {
  getLowStock,
  getMovementHistory,
  getInventoryValue,
} from '../controllers/report.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/low-stock', authenticate, getLowStock);
router.get('/movements', authenticate, getMovementHistory);
router.get('/inventory-value', authenticate, getInventoryValue);

export default router;
