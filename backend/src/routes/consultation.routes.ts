import { Router } from 'express';
import { ConsultationController } from '../controllers/consultation.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/patient/:patientId', ConsultationController.getByPatient);
router.get('/:id', ConsultationController.getById);
router.post('/', authorize('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR'), ConsultationController.create);

export default router;
