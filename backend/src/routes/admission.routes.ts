import { Router } from 'express';
import { AdmissionController } from '../controllers/admission.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', AdmissionController.getAll);
router.post('/', AdmissionController.create);
router.post('/discharge', AdmissionController.discharge);

export default router;
