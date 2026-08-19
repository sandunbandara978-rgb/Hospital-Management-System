import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { ENV } from './config/env';
import { errorHandler } from './middleware/error.middleware';

// Routes
import authRoutes from './routes/auth.routes';
import patientRoutes from './routes/patient.routes';
import doctorRoutes from './routes/doctor.routes';
import appointmentRoutes from './routes/appointment.routes';
import opdRoutes from './routes/opd.routes';
import consultationRoutes from './routes/consultation.routes';
import emrRoutes from './routes/emr.routes';
import wardRoutes from './routes/ward.routes';
import admissionRoutes from './routes/admission.routes';
import emergencyRoutes from './routes/emergency.routes';
import labRoutes from './routes/lab.routes';
import pharmacyRoutes from './routes/pharmacy.routes';
import inventoryRoutes from './routes/inventory.routes';
import billingRoutes from './routes/billing.routes';
import insuranceRoutes from './routes/insurance.routes';
import reportRoutes from './routes/report.routes';
import auditRoutes from './routes/audit.routes';
import notificationRoutes from './routes/notification.routes';
import searchRoutes from './routes/search.routes';

const app = express();

// Security Middlewares
app.use(helmet());
app.use(
  cors({
    origin: ENV.FRONTEND_URL || '*',
    credentials: true,
  })
);

// Rate limiter for API protection
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: { success: false, message: 'Too many requests from this IP, please try again later.' },
});
app.use('/api', limiter);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', system: 'HMS Production API', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/doctors', doctorRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/opd', opdRoutes);
app.use('/api/consultations', consultationRoutes);
app.use('/api/emr', emrRoutes);
app.use('/api/wards', wardRoutes);
app.use('/api/admissions', admissionRoutes);
app.use('/api/emergency', emergencyRoutes);
app.use('/api/laboratory', labRoutes);
app.use('/api/pharmacy', pharmacyRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/insurance', insuranceRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/audit-logs', auditRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/search', searchRoutes);

// Global Error Handler
app.use(errorHandler);

export default app;
