import { Router } from 'express';
import { EmergencyController } from '../controllers/emergency.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', EmergencyController.getAll);
router.post('/', EmergencyController.create);
router.patch('/:id/status', EmergencyController.updateStatus);

export default router;
