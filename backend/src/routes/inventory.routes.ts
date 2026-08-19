import { Router } from 'express';
import { InventoryController } from '../controllers/inventory.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/items', InventoryController.getAll);
router.get('/suppliers', InventoryController.getSuppliers);
router.get('/transactions', InventoryController.getTransactions);
router.post('/transactions', InventoryController.addTransaction);

export default router;
