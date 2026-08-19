import { Router } from 'express';
import { BillingController } from '../controllers/billing.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/services', BillingController.getServices);
router.get('/invoices', BillingController.getInvoices);
router.get('/invoices/:id', BillingController.getById);
router.post('/invoices', BillingController.createInvoice);
router.post('/payments', BillingController.recordPayment);

export default router;
