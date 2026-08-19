import { Router } from 'express';
import { InsuranceController } from '../controllers/insurance.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/claims', InsuranceController.getClaims);
router.post('/claims', InsuranceController.submitClaim);
router.patch('/claims/:id/status', InsuranceController.updateStatus);

export default router;
