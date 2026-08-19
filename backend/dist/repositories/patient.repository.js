"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PatientRepository = void 0;
const db_1 = require("../config/db");
class PatientRepository {
    static async generatePatientNumber() {
        const year = new Date().getFullYear();
        const countRes = await (0, db_1.query)(`SELECT COUNT(*) as count FROM patients`);
        const count = parseInt(countRes.rows[0].count, 10) + 1;
        return `P-${year}-${count.toString().padStart(5, '0')}`;
    }
    static async getAll(page = 1, limit = 10, search = '') {
        const offset = (page - 1) * limit;
        let searchClause = '';
        const params = [limit, offset];
        if (search) {
            params.push(`%${search}%`);
            searchClause = `WHERE p.full_name ILIKE $3 OR p.patient_number ILIKE $3 OR p.phone ILIKE $3 OR p.nic_passport ILIKE $3`;
        }
        const countSql = `SELECT COUNT(*) as count FROM patients p ${searchClause}`;
        const countParams = search ? [`%${search}%`] : [];
        const countRes = await (0, db_1.query)(countSql, countParams);
        const total = parseInt(countRes.rows[0].count, 10);
        const sql = `
      SELECT p.*
      FROM patients p
      ${searchClause}
      ORDER BY p.created_at DESC
      LIMIT $1 OFFSET $2
    `;
        const res = await (0, db_1.query)(sql, params);
        return {
            patients: res.rows,
            total,
            page,
            limit,
            pages: Math.ceil(total / limit),
        };
    }
    static async getById(id) {
        const res = await (0, db_1.query)(`SELECT * FROM patients WHERE id = $1`, [id]);
        return res.rows[0] || null;
    }
    static async getByUserId(userId) {
        const res = await (0, db_1.query)(`SELECT * FROM patients WHERE user_id = $1`, [userId]);
        return res.rows[0] || null;
    }
    static async create(data) {
        const patientNumber = await this.generatePatientNumber();
        const res = await (0, db_1.query)(`INSERT INTO patients (
        patient_number, user_id, full_name, dob, gender, nic_passport, phone, email, address,
        emergency_contact_name, emergency_contact_phone, blood_group, allergies
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
       RETURNING *`, [
            patientNumber,
            data.userId || null,
            data.fullName,
            data.dob,
            data.gender,
            data.nicPassport || null,
            data.phone,
            data.email || null,
            data.address || null,
            data.emergencyContactName || null,
            data.emergencyContactPhone || null,
            data.bloodGroup || null,
            data.allergies || null,
        ]);
        return res.rows[0];
    }
    static async update(id, data) {
        const res = await (0, db_1.query)(`UPDATE patients SET
        full_name = COALESCE($2, full_name),
        dob = COALESCE($3, dob),
        gender = COALESCE($4, gender),
        nic_passport = COALESCE($5, nic_passport),
        phone = COALESCE($6, phone),
        email = COALESCE($7, email),
        address = COALESCE($8, address),
        emergency_contact_name = COALESCE($9, emergency_contact_name),
        emergency_contact_phone = COALESCE($10, emergency_contact_phone),
        blood_group = COALESCE($11, blood_group),
        allergies = COALESCE($12, allergies),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`, [
            id,
            data.fullName,
            data.dob,
            data.gender,
            data.nicPassport,
            data.phone,
            data.email,
            data.address,
            data.emergencyContactName,
            data.emergencyContactPhone,
            data.bloodGroup,
            data.allergies,
        ]);
        return res.rows[0];
    }
    // Multi-tab patient profile details
    static async getPatientFullDetails(id) {
        const patient = await this.getById(id);
        if (!patient)
            return null;
        const [history, insurance, appointments, admissions, consultations, prescriptions, labs, invoices, documents,] = await Promise.all([
            (0, db_1.query)(`SELECT * FROM medical_histories WHERE patient_id = $1 ORDER BY created_at DESC`, [id]),
            (0, db_1.query)(`SELECT * FROM patient_insurance WHERE patient_id = $1 ORDER BY created_at DESC`, [id]),
            (0, db_1.query)(`SELECT a.*, d.specialization, u.full_name as doctor_name, dep.name as department_name
         FROM appointments a
         JOIN doctors d ON a.doctor_id = d.id
         JOIN users u ON d.user_id = u.id
         JOIN departments dep ON a.department_id = dep.id
         WHERE a.patient_id = $1 ORDER BY a.appointment_date DESC`, [id]),
            (0, db_1.query)(`SELECT adm.*, w.name as ward_name, r.room_number, b.bed_number, u.full_name as doctor_name
         FROM admissions adm
         JOIN wards w ON adm.ward_id = w.id
         JOIN rooms r ON adm.room_id = r.id
         JOIN beds b ON adm.bed_id = b.id
         JOIN doctors d ON adm.doctor_id = d.id
         JOIN users u ON d.user_id = u.id
         WHERE adm.patient_id = $1 ORDER BY adm.admission_date DESC`, [id]),
            (0, db_1.query)(`SELECT c.*, u.full_name as doctor_name
         FROM consultations c
         JOIN doctors d ON c.doctor_id = d.id
         JOIN users u ON d.user_id = u.id
         WHERE c.patient_id = $1 ORDER BY c.consultation_date DESC`, [id]),
            (0, db_1.query)(`SELECT rx.*, u.full_name as doctor_name,
           (SELECT json_agg(pi.*) FROM prescription_items pi WHERE pi.prescription_id = rx.id) as items
         FROM prescriptions rx
         JOIN doctors d ON rx.doctor_id = d.id
         JOIN users u ON d.user_id = u.id
         WHERE rx.patient_id = $1 ORDER BY rx.created_at DESC`, [id]),
            (0, db_1.query)(`SELECT lr.*, u.full_name as doctor_name,
           (SELECT json_agg(lres.*) FROM lab_results lres WHERE lres.lab_request_id = lr.id) as results
         FROM lab_requests lr
         JOIN doctors d ON lr.doctor_id = d.id
         JOIN users u ON d.user_id = u.id
         WHERE lr.patient_id = $1 ORDER BY lr.created_at DESC`, [id]),
            (0, db_1.query)(`SELECT * FROM invoices WHERE patient_id = $1 ORDER BY created_at DESC`, [id]),
            (0, db_1.query)(`SELECT * FROM documents WHERE patient_id = $1 ORDER BY uploaded_at DESC`, [id]),
        ]);
        return {
            patient,
            medicalHistory: history.rows,
            insurance: insurance.rows,
            appointments: appointments.rows,
            admissions: admissions.rows,
            consultations: consultations.rows,
            prescriptions: prescriptions.rows,
            laboratory: labs.rows,
            invoices: invoices.rows,
            documents: documents.rows,
        };
    }
}
exports.PatientRepository = PatientRepository;
