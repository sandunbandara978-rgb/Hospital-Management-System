import { Router } from 'express';
import { EmrController } from '../controllers/emr.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/patient/:patientId/timeline', EmrController.getTimeline);

export default router;
