import { Router } from 'express';
import { AppointmentController } from '../controllers/appointment.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', AppointmentController.getAll);
router.post('/', AppointmentController.create);
router.patch('/:id/status', AppointmentController.updateStatus);

export default router;
