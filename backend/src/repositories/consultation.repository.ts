import { query, getClient } from '../config/db';

export class ConsultationRepository {
  static async getByPatientId(patientId: string) {
    const res = await query(
      `SELECT c.*, u.full_name as doctor_name, d.specialization
       FROM consultations c
       JOIN doctors d ON c.doctor_id = d.id
       JOIN users u ON d.user_id = u.id
       WHERE c.patient_id = $1
       ORDER BY c.consultation_date DESC`,
      [patientId]
    );
    return res.rows;
  }

  static async getById(id: string) {
    const res = await query(
      `SELECT c.*, p.full_name as patient_name, p.patient_number, u.full_name as doctor_name, d.specialization
       FROM consultations c
       JOIN patients p ON c.patient_id = p.id
       JOIN doctors d ON c.doctor_id = d.id
       JOIN users u ON d.user_id = u.id
       WHERE c.id = $1`,
      [id]
    );
    return res.rows[0] || null;
  }

  static async createConsultation(data: {
    appointmentId?: string;
    patientId: string;
    doctorId: string;
    chiefComplaint: string;
    symptoms?: string;
    vitalsJson?: any;
    physicalExam?: string;
    diagnosis: string;
    treatmentPlan?: string;
    doctorNotes?: string;
    followUpDate?: string;
    prescriptions?: Array<{ medicineId: string; dosage: string; frequency: string; durationDays: number; quantity: number }>;
    labRequests?: Array<{ testTypeId: string; priority: string }>;
  }) {
    const client = await getClient();
    try {
      await client.query('BEGIN');

      // 1. Insert Consultation Record
      const consultRes = await client.query(
        `INSERT INTO consultations (
          appointment_id, patient_id, doctor_id, chief_complaint, symptoms, vitals_json,
          physical_exam, diagnosis, treatment_plan, doctor_notes, follow_up_date
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         RETURNING *`,
        [
          data.appointmentId || null,
          data.patientId,
          data.doctorId,
          data.chiefComplaint,
          data.symptoms || null,
          JSON.stringify(data.vitalsJson || {}),
          data.physicalExam || null,
          data.diagnosis,
          data.treatmentPlan || null,
          data.doctorNotes || null,
          data.followUpDate || null,
        ]
      );
      const consultation = consultRes.rows[0];

      // 2. Insert Prescriptions if any
      if (data.prescriptions && data.prescriptions.length > 0) {
        const year = new Date().getFullYear();
        const rxNum = `RX-${year}-${Math.floor(100000 + Math.random() * 900000)}`;
        const rxRes = await client.query(
          `INSERT INTO prescriptions (prescription_number, consultation_id, patient_id, doctor_id, status, instructions)
           VALUES ($1, $2, $3, $4, 'PENDING', $5)
           RETURNING id`,
          [rxNum, consultation.id, data.patientId, data.doctorId, data.treatmentPlan || 'Take as directed']
        );
        const rxId = rxRes.rows[0].id;

        for (const item of data.prescriptions) {
          await client.query(
            `INSERT INTO prescription_items (prescription_id, medicine_id, dosage, frequency, duration_days, quantity, status)
             VALUES ($1, $2, $3, $4, $5, $6, 'PENDING')`,
            [rxId, item.medicineId, item.dosage, item.frequency, item.durationDays, item.quantity]
          );
        }
      }

      // 3. Insert Lab Request if any
      if (data.labRequests && data.labRequests.length > 0) {
        const year = new Date().getFullYear();
        const reqNum = `LR-${year}-${Math.floor(100000 + Math.random() * 900000)}`;
        const labReqRes = await client.query(
          `INSERT INTO lab_requests (request_number, patient_id, doctor_id, consultation_id, priority, status)
           VALUES ($1, $2, $3, $4, 'NORMAL', 'REQUESTED')
           RETURNING id`,
          [reqNum, data.patientId, data.doctorId, consultation.id]
        );
        const labReqId = labReqRes.rows[0].id;

        for (const lr of data.labRequests) {
          await client.query(
            `INSERT INTO lab_results (lab_request_id, test_type_id, result_value, is_abnormal)
             VALUES ($1, $2, 'PENDING_PROCESSING', false)`,
            [labReqId, lr.testTypeId]
          );
        }
      }

      // 4. Update Appointment status if applicable
      if (data.appointmentId) {
        await client.query(`UPDATE appointments SET status = 'COMPLETED' WHERE id = $1`, [data.appointmentId]);
        await client.query(`UPDATE opd_queue SET status = 'COMPLETED' WHERE appointment_id = $1`, [data.appointmentId]);
      }

      await client.query('COMMIT');
      return consultation;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}
