import { Router } from 'express';
import { OpdController } from '../controllers/opd.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/queue', OpdController.getLiveQueue);
router.post('/tokens', OpdController.issueToken);
router.patch('/queue/:id/status', OpdController.updateStatus);

export default router;
