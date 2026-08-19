"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpdRepository = void 0;
const db_1 = require("../config/db");
class OpdRepository {
    static async getLiveQueue(date, doctorId) {
        const queueDate = date || new Date().toISOString().split('T')[0];
        let sql = `
      SELECT q.*,
             p.full_name as patient_name, p.patient_number, p.phone as patient_phone,
             u.full_name as doctor_name, dep.name as department_name
      FROM opd_queue q
      JOIN patients p ON q.patient_id = p.id
      JOIN doctors d ON q.doctor_id = d.id
      JOIN users u ON d.user_id = u.id
      JOIN departments dep ON d.department_id = dep.id
      WHERE q.queue_date = $1
    `;
        const params = [queueDate];
        if (doctorId) {
            params.push(doctorId);
            sql += ` AND q.doctor_id = $${params.length}`;
        }
        sql += ` ORDER BY CASE WHEN q.priority = 'VIP' THEN 1 WHEN q.priority = 'URGENT' THEN 2 ELSE 3 END, q.token_number ASC`;
        const res = await (0, db_1.query)(sql, params);
        return res.rows;
    }
    static async issueToken(data) {
        const today = new Date().toISOString().split('T')[0];
        const maxTokenRes = await (0, db_1.query)(`SELECT COALESCE(MAX(token_number), 100) + 1 as next_token FROM opd_queue WHERE queue_date = $1 AND doctor_id = $2`, [today, data.doctorId]);
        const tokenNumber = parseInt(maxTokenRes.rows[0].next_token, 10);
        const res = await (0, db_1.query)(`INSERT INTO opd_queue (token_number, patient_id, doctor_id, appointment_id, queue_date, priority, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'WAITING')
       RETURNING *`, [tokenNumber, data.patientId, data.doctorId, data.appointmentId || null, today, data.priority || 'NORMAL']);
        // Also update appointment status to CHECKED_IN if linked
        if (data.appointmentId) {
            await (0, db_1.query)(`UPDATE appointments SET status = 'CHECKED_IN' WHERE id = $1`, [data.appointmentId]);
        }
        return res.rows[0];
    }
    static async updateQueueStatus(queueId, status) {
        const res = await (0, db_1.query)(`UPDATE opd_queue SET status = $2 WHERE id = $1 RETURNING *`, [queueId, status]);
        return res.rows[0];
    }
}
exports.OpdRepository = OpdRepository;
