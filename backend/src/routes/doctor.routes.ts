import { Router } from 'express';
import { DoctorController } from '../controllers/doctor.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', DoctorController.getAll);
router.get('/departments', DoctorController.getDepartments);
router.get('/:id', DoctorController.getById);

export default router;
