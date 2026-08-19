import { Router } from 'express';
import { WardController } from '../controllers/ward.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/hierarchy', WardController.getHierarchy);
router.get('/beds/available', WardController.getAvailableBeds);
router.patch('/beds/:bedId/status', WardController.updateBedStatus);

export default router;
