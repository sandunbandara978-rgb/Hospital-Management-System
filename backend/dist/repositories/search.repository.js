"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SearchRepository = void 0;
const db_1 = require("../config/db");
class SearchRepository {
    static async globalSearch(term) {
        if (!term || term.trim().length < 2) {
            return { patients: [], doctors: [], invoices: [], admissions: [], prescriptions: [], labRequests: [] };
        }
        const q = `%${term.trim()}%`;
        const [patients, doctors, invoices, admissions, prescriptions, labRequests] = await Promise.all([
            (0, db_1.query)(`SELECT id, patient_number, full_name, phone, gender, blood_group FROM patients
         WHERE full_name ILIKE $1 OR patient_number ILIKE $1 OR phone ILIKE $1 OR nic_passport ILIKE $1 LIMIT 5`, [q]),
            (0, db_1.query)(`SELECT d.id, d.doctor_code, d.specialization, u.full_name, dep.name as department_name
         FROM doctors d
         JOIN users u ON d.user_id = u.id
         JOIN departments dep ON d.department_id = dep.id
         WHERE u.full_name ILIKE $1 OR d.doctor_code ILIKE $1 OR d.specialization ILIKE $1 LIMIT 5`, [q]),
            (0, db_1.query)(`SELECT inv.id, inv.invoice_number, inv.net_amount, inv.status, p.full_name as patient_name
         FROM invoices inv
         JOIN patients p ON inv.patient_id = p.id
         WHERE inv.invoice_number ILIKE $1 OR p.full_name ILIKE $1 LIMIT 5`, [q]),
            (0, db_1.query)(`SELECT adm.id, adm.admission_number, adm.status, p.full_name as patient_name, w.name as ward_name
         FROM admissions adm
         JOIN patients p ON adm.patient_id = p.id
         JOIN wards w ON adm.ward_id = w.id
         WHERE adm.admission_number ILIKE $1 OR p.full_name ILIKE $1 LIMIT 5`, [q]),
            (0, db_1.query)(`SELECT rx.id, rx.prescription_number, rx.status, p.full_name as patient_name
         FROM prescriptions rx
         JOIN patients p ON rx.patient_id = p.id
         WHERE rx.prescription_number ILIKE $1 OR p.full_name ILIKE $1 LIMIT 5`, [q]),
            (0, db_1.query)(`SELECT lr.id, lr.request_number, lr.status, lr.priority, p.full_name as patient_name
         FROM lab_requests lr
         JOIN patients p ON lr.patient_id = p.id
         WHERE lr.request_number ILIKE $1 OR p.full_name ILIKE $1 LIMIT 5`, [q]),
        ]);
        return {
            patients: patients.rows,
            doctors: doctors.rows,
            invoices: invoices.rows,
            admissions: admissions.rows,
            prescriptions: prescriptions.rows,
            labRequests: labRequests.rows,
        };
    }
}
exports.SearchRepository = SearchRepository;
