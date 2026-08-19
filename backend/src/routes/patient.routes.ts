import { Router } from 'express';
import { PatientController } from '../controllers/patient.controller';
import { authenticate } from '../middleware/auth.middleware';
import { authorize } from '../middleware/rbac.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorize('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST', 'ACCOUNTANT'), PatientController.getAll);
router.get('/:id', PatientController.getById);
router.post('/', authorize('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'RECEPTIONIST'), PatientController.create);
router.put('/:id', authorize('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'RECEPTIONIST', 'DOCTOR'), PatientController.update);

export default router;
