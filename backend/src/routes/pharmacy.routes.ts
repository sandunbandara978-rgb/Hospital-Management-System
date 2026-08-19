import { Router } from 'express';
import { PharmacyController } from '../controllers/pharmacy.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/medicines', PharmacyController.getMedicines);
router.get('/prescriptions', PharmacyController.getPrescriptions);
router.get('/alerts', PharmacyController.getAlerts);
router.post('/prescriptions/:prescriptionId/dispense', PharmacyController.dispense);

export default router;
