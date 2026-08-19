import { Router } from 'express';
import { LabController } from '../controllers/lab.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/categories', LabController.getCategories);
router.get('/test-types', LabController.getTestTypes);
router.get('/requests', LabController.getRequests);
router.post('/requests', LabController.createRequest);
router.post('/results', LabController.submitResult);

export default router;
