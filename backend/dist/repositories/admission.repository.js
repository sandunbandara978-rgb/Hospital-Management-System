"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdmissionRepository = void 0;
const db_1 = require("../config/db");
class AdmissionRepository {
    static async generateAdmissionNumber() {
        const year = new Date().getFullYear();
        const countRes = await (0, db_1.query)(`SELECT COUNT(*) as count FROM admissions`);
        const count = parseInt(countRes.rows[0].count, 10) + 1;
        return `ADM-${year}-${count.toString().padStart(5, '0')}`;
    }
    static async getAll(statusFilter) {
        let sql = `
      SELECT adm.*,
             p.full_name as patient_name, p.patient_number, p.phone as patient_phone,
             u.full_name as doctor_name, w.name as ward_name, r.room_number, b.bed_number,
             d.discharge_summary, d.discharge_reason
      FROM admissions adm
      JOIN patients p ON adm.patient_id = p.id
      JOIN doctors doc ON adm.doctor_id = doc.id
      JOIN users u ON doc.user_id = u.id
      JOIN wards w ON adm.ward_id = w.id
      JOIN rooms r ON adm.room_id = r.id
      JOIN beds b ON adm.bed_id = b.id
      LEFT JOIN discharges d ON adm.id = d.admission_id
      WHERE 1=1
    `;
        const params = [];
        if (statusFilter) {
            params.push(statusFilter);
            sql += ` AND adm.status = $1`;
        }
        sql += ` ORDER BY adm.admission_date DESC`;
        const res = await (0, db_1.query)(sql, params);
        return res.rows;
    }
    static async createAdmission(data) {
        const client = await (0, db_1.getClient)();
        try {
            await client.query('BEGIN');
            const admNumber = await this.generateAdmissionNumber();
            // 1. Insert Admission Record
            const admRes = await client.query(`INSERT INTO admissions (admission_number, patient_id, doctor_id, ward_id, room_id, bed_id, admission_reason, initial_diagnosis, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'ADMITTED')
         RETURNING *`, [
                admNumber,
                data.patientId,
                data.doctorId,
                data.wardId,
                data.roomId,
                data.bedId,
                data.admissionReason,
                data.initialDiagnosis || null,
            ]);
            const admission = admRes.rows[0];
            // 2. Mark Bed as OCCUPIED
            await client.query(`UPDATE beds SET status = 'OCCUPIED' WHERE id = $1`, [data.bedId]);
            await client.query('COMMIT');
            return admission;
        }
        catch (err) {
            await client.query('ROLLBACK');
            throw err;
        }
        finally {
            client.release();
        }
    }
    static async dischargePatient(data) {
        const client = await (0, db_1.getClient)();
        try {
            await client.query('BEGIN');
            // Get admission to find bed ID
            const admRes = await client.query(`SELECT bed_id FROM admissions WHERE id = $1`, [data.admissionId]);
            if (admRes.rows.length === 0) {
                throw new Error('Admission record not found');
            }
            const bedId = admRes.rows[0].bed_id;
            // 1. Update Admission status to DISCHARGED
            await client.query(`UPDATE admissions SET status = 'DISCHARGED', discharge_date = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $1`, [data.admissionId]);
            // 2. Insert Discharge Summary Record
            const disRes = await client.query(`INSERT INTO discharges (admission_id, discharge_reason, discharge_summary, doctor_id)
         VALUES ($1, $2, $3, $4)
         RETURNING *`, [data.admissionId, data.dischargeReason, data.dischargeSummary, data.doctorId]);
            // 3. Mark Bed as CLEANING
            await client.query(`UPDATE beds SET status = 'CLEANING' WHERE id = $1`, [bedId]);
            await client.query('COMMIT');
            return disRes.rows[0];
        }
        catch (err) {
            await client.query('ROLLBACK');
            throw err;
        }
        finally {
            client.release();
        }
    }
}
exports.AdmissionRepository = AdmissionRepository;
