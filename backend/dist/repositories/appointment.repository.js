"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentRepository = void 0;
const db_1 = require("../config/db");
class AppointmentRepository {
    static async generateAppointmentNumber() {
        const year = new Date().getFullYear();
        const countRes = await (0, db_1.query)(`SELECT COUNT(*) as count FROM appointments`);
        const count = parseInt(countRes.rows[0].count, 10) + 1;
        return `APP-${year}-${count.toString().padStart(5, '0')}`;
    }
    static async getAll(filters) {
        let sql = `
      SELECT a.*,
             p.full_name as patient_name, p.patient_number, p.phone as patient_phone,
             u.full_name as doctor_name, d.specialization, dep.name as department_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users u ON d.user_id = u.id
      JOIN departments dep ON a.department_id = dep.id
      WHERE 1=1
    `;
        const params = [];
        if (filters.date) {
            params.push(filters.date);
            sql += ` AND DATE(a.appointment_date) = $${params.length}`;
        }
        if (filters.doctorId) {
            params.push(filters.doctorId);
            sql += ` AND a.doctor_id = $${params.length}`;
        }
        if (filters.patientId) {
            params.push(filters.patientId);
            sql += ` AND a.patient_id = $${params.length}`;
        }
        if (filters.status) {
            params.push(filters.status);
            sql += ` AND a.status = $${params.length}`;
        }
        sql += ` ORDER BY a.appointment_date DESC`;
        const res = await (0, db_1.query)(sql, params);
        return res.rows;
    }
    static async checkDoubleBooking(doctorId, appointmentDate) {
        // Check if there is an active appointment for the doctor within 15 minutes of the requested time
        const res = await (0, db_1.query)(`SELECT id FROM appointments
       WHERE doctor_id = $1
         AND status NOT IN ('CANCELLED', 'NO_SHOW')
         AND ABS(EXTRACT(EPOCH FROM (appointment_date - $2::timestamp))) < 900`, [doctorId, appointmentDate]);
        return res.rows.length > 0;
    }
    static async create(data) {
        const isDoubleBooked = await this.checkDoubleBooking(data.doctorId, data.appointmentDate);
        if (isDoubleBooked) {
            throw new Error('Doctor already has an appointment booked around this time slot.');
        }
        const apptNum = await this.generateAppointmentNumber();
        const res = await (0, db_1.query)(`INSERT INTO appointments (appointment_number, patient_id, doctor_id, department_id, appointment_date, priority, reason)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`, [
            apptNum,
            data.patientId,
            data.doctorId,
            data.departmentId,
            data.appointmentDate,
            data.priority || 'NORMAL',
            data.reason || null,
        ]);
        return res.rows[0];
    }
    static async updateStatus(id, status, cancellationReason) {
        const res = await (0, db_1.query)(`UPDATE appointments
       SET status = $2, cancellation_reason = COALESCE($3, cancellation_reason), updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`, [id, status, cancellationReason || null]);
        return res.rows[0];
    }
}
exports.AppointmentRepository = AppointmentRepository;
