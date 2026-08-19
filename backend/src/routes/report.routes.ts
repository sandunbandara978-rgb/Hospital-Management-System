import { Router } from 'express';
import { ReportController } from '../controllers/report.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/dashboard-metrics', ReportController.getDashboardMetrics);
router.get('/revenue-chart', ReportController.getRevenueChart);
router.get('/patient-registrations', ReportController.getPatientRegistrationChart);
router.get('/department-performance', ReportController.getDepartmentPerformance);

export default router;
