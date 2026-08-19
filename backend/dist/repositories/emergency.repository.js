"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmergencyRepository = void 0;
const db_1 = require("../config/db");
class EmergencyRepository {
    static async generateEmergencyNumber() {
        const year = new Date().getFullYear();
        const countRes = await (0, db_1.query)(`SELECT COUNT(*) as count FROM emergency_cases`);
        const count = parseInt(countRes.rows[0].count, 10) + 1;
        return `EMR-${year}-${count.toString().padStart(5, '0')}`;
    }
    static async getAll(statusFilter) {
        let sql = `
      SELECT e.*,
             p.full_name as patient_name, p.patient_number,
             u.full_name as doctor_name, b.bed_number
      FROM emergency_cases e
      LEFT JOIN patients p ON e.patient_id = p.id
      LEFT JOIN doctors d ON e.assigned_doctor_id = d.id
      LEFT JOIN users u ON d.user_id = u.id
      LEFT JOIN beds b ON e.bed_id = b.id
      WHERE 1=1
    `;
        const params = [];
        if (statusFilter) {
            params.push(statusFilter);
            sql += ` AND e.status = $1`;
        }
        sql += ` ORDER BY CASE WHEN e.triage_level = 'CRITICAL' THEN 1 WHEN e.triage_level = 'HIGH' THEN 2 WHEN e.triage_level = 'MEDIUM' THEN 3 ELSE 4 END, e.created_at DESC`;
        const res = await (0, db_1.query)(sql, params);
        return res.rows;
    }
    static async create(data) {
        const emrNum = await this.generateEmergencyNumber();
        const res = await (0, db_1.query)(`INSERT INTO emergency_cases (
        emergency_number, patient_id, temp_patient_name, triage_level, chief_complaint, vitals_json, assigned_doctor_id, bed_id, status
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'IN_TRIAGE')
       RETURNING *`, [
            emrNum,
            data.patientId || null,
            data.tempPatientName || null,
            data.triageLevel,
            data.chiefComplaint,
            JSON.stringify(data.vitalsJson || {}),
            data.assignedDoctorId || null,
            data.bedId || null,
        ]);
        if (data.bedId) {
            await (0, db_1.query)(`UPDATE beds SET status = 'OCCUPIED' WHERE id = $1`, [data.bedId]);
        }
        return res.rows[0];
    }
    static async updateStatus(id, status, doctorId, bedId) {
        const res = await (0, db_1.query)(`UPDATE emergency_cases
       SET status = $2,
           assigned_doctor_id = COALESCE($3, assigned_doctor_id),
           bed_id = COALESCE($4, bed_id),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`, [id, status, doctorId || null, bedId || null]);
        if (bedId && status === 'UNDER_TREATMENT') {
            await (0, db_1.query)(`UPDATE beds SET status = 'OCCUPIED' WHERE id = $1`, [bedId]);
        }
        return res.rows[0];
    }
}
exports.EmergencyRepository = EmergencyRepository;
