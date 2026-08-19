"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmrRepository = void 0;
const db_1 = require("../config/db");
class EmrRepository {
    static async getPatientTimeline(patientId, eventTypeFilter) {
        const timeline = [];
        // 1. Patient Registration
        const patRes = await (0, db_1.query)(`SELECT id, patient_number, full_name, created_at FROM patients WHERE id = $1`, [patientId]);
        if (patRes.rows.length > 0) {
            const p = patRes.rows[0];
            timeline.push({
                id: `reg-${p.id}`,
                eventType: 'REGISTRATION',
                eventDate: p.created_at,
                title: 'Patient Registered at Hospital',
                details: { patientNumber: p.patient_number, name: p.full_name },
            });
        }
        // 2. Appointments
        const apptRes = await (0, db_1.query)(`SELECT a.id, a.appointment_number, a.appointment_date, a.status, a.reason, u.full_name as doctor_name, dep.name as department_name
       FROM appointments a
       JOIN doctors d ON a.doctor_id = d.id
       JOIN users u ON d.user_id = u.id
       JOIN departments dep ON a.department_id = dep.id
       WHERE a.patient_id = $1`, [patientId]);
        for (const a of apptRes.rows) {
            timeline.push({
                id: `app-${a.id}`,
                eventType: 'APPOINTMENT',
                eventDate: a.appointment_date,
                title: `Appointment (${a.status})`,
                doctorName: a.doctor_name,
                departmentName: a.department_name,
                details: { number: a.appointment_number, status: a.status, reason: a.reason },
            });
        }
        // 3. Consultations & Diagnoses
        const consultRes = await (0, db_1.query)(`SELECT c.id, c.consultation_date, c.chief_complaint, c.diagnosis, c.treatment_plan, u.full_name as doctor_name
       FROM consultations c
       JOIN doctors d ON c.doctor_id = d.id
       JOIN users u ON d.user_id = u.id
       WHERE c.patient_id = $1`, [patientId]);
        for (const c of consultRes.rows) {
            timeline.push({
                id: `con-${c.id}`,
                eventType: 'CONSULTATION',
                eventDate: c.consultation_date,
                title: `Doctor Consultation: ${c.diagnosis}`,
                doctorName: c.doctor_name,
                details: { complaint: c.chief_complaint, diagnosis: c.diagnosis, plan: c.treatment_plan },
            });
        }
        // 4. Prescriptions
        const rxRes = await (0, db_1.query)(`SELECT rx.id, rx.prescription_number, rx.status, rx.created_at, u.full_name as doctor_name
       FROM prescriptions rx
       JOIN doctors d ON rx.doctor_id = d.id
       JOIN users u ON d.user_id = u.id
       WHERE rx.patient_id = $1`, [patientId]);
        for (const r of rxRes.rows) {
            timeline.push({
                id: `rx-${r.id}`,
                eventType: 'PRESCRIPTION',
                eventDate: r.created_at,
                title: `Prescription Issued (${r.prescription_number})`,
                doctorName: r.doctor_name,
                details: { number: r.prescription_number, status: r.status },
            });
        }
        // 5. Lab Results
        const labRes = await (0, db_1.query)(`SELECT lr.id, lr.request_number, lr.created_at, lr.status, u.full_name as doctor_name
       FROM lab_requests lr
       JOIN doctors d ON lr.doctor_id = d.id
       JOIN users u ON d.user_id = u.id
       WHERE lr.patient_id = $1`, [patientId]);
        for (const l of labRes.rows) {
            timeline.push({
                id: `lab-${l.id}`,
                eventType: 'LAB_RESULT',
                eventDate: l.created_at,
                title: `Laboratory Request (${l.request_number})`,
                doctorName: l.doctor_name,
                details: { requestNumber: l.request_number, status: l.status },
            });
        }
        // 6. Inpatient Admissions
        const admRes = await (0, db_1.query)(`SELECT adm.id, adm.admission_number, adm.admission_date, adm.status, w.name as ward_name, r.room_number, b.bed_number, u.full_name as doctor_name
       FROM admissions adm
       JOIN wards w ON adm.ward_id = w.id
       JOIN rooms r ON adm.room_id = r.id
       JOIN beds b ON adm.bed_id = b.id
       JOIN doctors d ON adm.doctor_id = d.id
       JOIN users u ON d.user_id = u.id
       WHERE adm.patient_id = $1`, [patientId]);
        for (const adm of admRes.rows) {
            timeline.push({
                id: `adm-${adm.id}`,
                eventType: 'ADMISSION',
                eventDate: adm.admission_date,
                title: `Admitted to Ward: ${adm.ward_name} (${adm.room_number} / ${adm.bed_number})`,
                doctorName: adm.doctor_name,
                details: { admissionNumber: adm.admission_number, status: adm.status },
            });
        }
        // Sort chronologically (newest first)
        timeline.sort((a, b) => new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime());
        if (eventTypeFilter) {
            return timeline.filter((item) => item.eventType === eventTypeFilter);
        }
        return timeline;
    }
}
exports.EmrRepository = EmrRepository;
