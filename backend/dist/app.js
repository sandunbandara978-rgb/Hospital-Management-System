"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const env_1 = require("./config/env");
const error_middleware_1 = require("./middleware/error.middleware");
// Routes
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const patient_routes_1 = __importDefault(require("./routes/patient.routes"));
const doctor_routes_1 = __importDefault(require("./routes/doctor.routes"));
const appointment_routes_1 = __importDefault(require("./routes/appointment.routes"));
const opd_routes_1 = __importDefault(require("./routes/opd.routes"));
const consultation_routes_1 = __importDefault(require("./routes/consultation.routes"));
const emr_routes_1 = __importDefault(require("./routes/emr.routes"));
const ward_routes_1 = __importDefault(require("./routes/ward.routes"));
const admission_routes_1 = __importDefault(require("./routes/admission.routes"));
const emergency_routes_1 = __importDefault(require("./routes/emergency.routes"));
const lab_routes_1 = __importDefault(require("./routes/lab.routes"));
const pharmacy_routes_1 = __importDefault(require("./routes/pharmacy.routes"));
const inventory_routes_1 = __importDefault(require("./routes/inventory.routes"));
const billing_routes_1 = __importDefault(require("./routes/billing.routes"));
const insurance_routes_1 = __importDefault(require("./routes/insurance.routes"));
const report_routes_1 = __importDefault(require("./routes/report.routes"));
const audit_routes_1 = __importDefault(require("./routes/audit.routes"));
const notification_routes_1 = __importDefault(require("./routes/notification.routes"));
const search_routes_1 = __importDefault(require("./routes/search.routes"));
const app = (0, express_1.default)();
// Security Middlewares
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: env_1.ENV.FRONTEND_URL || '*',
    credentials: true,
}));
// Rate limiter for API protection
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 300,
    message: { success: false, message: 'Too many requests from this IP, please try again later.' },
});
app.use('/api', limiter);
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', system: 'HMS Production API', timestamp: new Date().toISOString() });
});
// API Routes
app.use('/api/auth', auth_routes_1.default);
app.use('/api/patients', patient_routes_1.default);
app.use('/api/doctors', doctor_routes_1.default);
app.use('/api/appointments', appointment_routes_1.default);
app.use('/api/opd', opd_routes_1.default);
app.use('/api/consultations', consultation_routes_1.default);
app.use('/api/emr', emr_routes_1.default);
app.use('/api/wards', ward_routes_1.default);
app.use('/api/admissions', admission_routes_1.default);
app.use('/api/emergency', emergency_routes_1.default);
app.use('/api/laboratory', lab_routes_1.default);
app.use('/api/pharmacy', pharmacy_routes_1.default);
app.use('/api/inventory', inventory_routes_1.default);
app.use('/api/billing', billing_routes_1.default);
app.use('/api/insurance', insurance_routes_1.default);
app.use('/api/reports', report_routes_1.default);
app.use('/api/audit-logs', audit_routes_1.default);
app.use('/api/notifications', notification_routes_1.default);
app.use('/api/search', search_routes_1.default);
// Global Error Handler
app.use(error_middleware_1.errorHandler);
exports.default = app;
