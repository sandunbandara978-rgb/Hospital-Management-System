"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportRepository = void 0;
const db_1 = require("../config/db");
class ReportRepository {
    static async getDashboardMetrics() {
        const today = new Date().toISOString().split('T')[0];
        const [totalPatientsRes, todayApptsRes, admittedPatientsRes, bedsRes, emergencyRes, pendingLabsRes, pendingRxRes, todayRevenueRes, outstandingPaymentsRes, lowStockRes, expiringRes,] = await Promise.all([
            (0, db_1.query)(`SELECT COUNT(*) as count FROM patients`),
            (0, db_1.query)(`SELECT COUNT(*) as count FROM appointments WHERE DATE(appointment_date) = $1`, [today]),
            (0, db_1.query)(`SELECT COUNT(*) as count FROM admissions WHERE status = 'ADMITTED'`),
            (0, db_1.query)(`SELECT
           COUNT(*) as total,
           COUNT(*) FILTER (WHERE status = 'AVAILABLE') as available,
           COUNT(*) FILTER (WHERE status = 'OCCUPIED') as occupied,
           COUNT(*) FILTER (WHERE status = 'CLEANING') as cleaning,
           COUNT(*) FILTER (WHERE status = 'RESERVED') as reserved
         FROM beds`),
            (0, db_1.query)(`SELECT COUNT(*) as count FROM emergency_cases WHERE status IN ('IN_TRIAGE', 'UNDER_TREATMENT')`),
            (0, db_1.query)(`SELECT COUNT(*) as count FROM lab_requests WHERE status IN ('REQUESTED', 'SAMPLE_COLLECTED', 'PROCESSING')`),
            (0, db_1.query)(`SELECT COUNT(*) as count FROM prescriptions WHERE status = 'PENDING'`),
            (0, db_1.query)(`SELECT COALESCE(SUM(amount), 0) as revenue FROM payments WHERE DATE(paid_at) = $1`, [today]),
            (0, db_1.query)(`SELECT COALESCE(SUM(due_amount), 0) as outstanding FROM invoices WHERE status IN ('PENDING', 'PARTIALLY_PAID')`),
            (0, db_1.query)(`SELECT COUNT(*) as count FROM (
           SELECT m.id FROM medicines m LEFT JOIN medicine_batches mb ON m.id = mb.medicine_id
           GROUP BY m.id HAVING COALESCE(SUM(mb.quantity), 0) <= m.min_stock_level
         ) low`),
            (0, db_1.query)(`SELECT COUNT(*) as count FROM medicine_batches WHERE expiry_date <= (CURRENT_DATE + INTERVAL '60 days')`),
        ]);
        return {
            totalPatients: parseInt(totalPatientsRes.rows[0].count, 10),
            todayAppointments: parseInt(todayApptsRes.rows[0].count, 10),
            admittedPatients: parseInt(admittedPatientsRes.rows[0].count, 10),
            beds: {
                total: parseInt(bedsRes.rows[0].total, 10),
                available: parseInt(bedsRes.rows[0].available, 10),
                occupied: parseInt(bedsRes.rows[0].occupied, 10),
                cleaning: parseInt(bedsRes.rows[0].cleaning, 10),
                reserved: parseInt(bedsRes.rows[0].reserved, 10),
            },
            emergencyCases: parseInt(emergencyRes.rows[0].count, 10),
            pendingLabTests: parseInt(pendingLabsRes.rows[0].count, 10),
            pendingPrescriptions: parseInt(pendingRxRes.rows[0].count, 10),
            todayRevenue: parseFloat(todayRevenueRes.rows[0].revenue),
            outstandingPayments: parseFloat(outstandingPaymentsRes.rows[0].outstanding),
            lowStockMedicines: parseInt(lowStockRes.rows[0].count, 10),
            expiringMedicines: parseInt(expiringRes.rows[0].count, 10),
        };
    }
    static async getRevenueChartData() {
        const sql = `
      SELECT DATE_TRUNC('month', paid_at)::date as month, COALESCE(SUM(amount), 0) as total_revenue
      FROM payments
      WHERE paid_at >= CURRENT_DATE - INTERVAL '6 months'
      GROUP BY DATE_TRUNC('month', paid_at)
      ORDER BY month ASC
    `;
        const res = await (0, db_1.query)(sql);
        return res.rows;
    }
    static async getPatientRegistrationChartData() {
        const sql = `
      SELECT DATE_TRUNC('month', created_at)::date as month, COUNT(*) as new_patients
      FROM patients
      WHERE created_at >= CURRENT_DATE - INTERVAL '6 months'
      GROUP BY DATE_TRUNC('month', created_at)
      ORDER BY month ASC
    `;
        const res = await (0, db_1.query)(sql);
        return res.rows;
    }
    static async getDepartmentPerformanceData() {
        const sql = `
      SELECT dep.name as department_name, COUNT(a.id) as total_appointments
      FROM departments dep
      LEFT JOIN appointments a ON dep.id = a.department_id
      GROUP BY dep.id
      ORDER BY total_appointments DESC
    `;
        const res = await (0, db_1.query)(sql);
        return res.rows;
    }
}
exports.ReportRepository = ReportRepository;
