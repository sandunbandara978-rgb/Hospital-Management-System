import { query } from '../config/db';

export class OpdRepository {
  static async getLiveQueue(date?: string, doctorId?: string) {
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
    const params: any[] = [queueDate];

    if (doctorId) {
      params.push(doctorId);
      sql += ` AND q.doctor_id = $${params.length}`;
    }

    sql += ` ORDER BY CASE WHEN q.priority = 'VIP' THEN 1 WHEN q.priority = 'URGENT' THEN 2 ELSE 3 END, q.token_number ASC`;
    const res = await query(sql, params);
    return res.rows;
  }

  static async issueToken(data: { patientId: string; doctorId: string; appointmentId?: string; priority?: string }) {
    const today = new Date().toISOString().split('T')[0];
    const maxTokenRes = await query(
      `SELECT COALESCE(MAX(token_number), 100) + 1 as next_token FROM opd_queue WHERE queue_date = $1 AND doctor_id = $2`,
      [today, data.doctorId]
    );
    const tokenNumber = parseInt(maxTokenRes.rows[0].next_token, 10);

    const res = await query(
      `INSERT INTO opd_queue (token_number, patient_id, doctor_id, appointment_id, queue_date, priority, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'WAITING')
       RETURNING *`,
      [tokenNumber, data.patientId, data.doctorId, data.appointmentId || null, today, data.priority || 'NORMAL']
    );

    // Also update appointment status to CHECKED_IN if linked
    if (data.appointmentId) {
      await query(`UPDATE appointments SET status = 'CHECKED_IN' WHERE id = $1`, [data.appointmentId]);
    }

    return res.rows[0];
  }

  static async updateQueueStatus(queueId: string, status: string) {
    const res = await query(`UPDATE opd_queue SET status = $2 WHERE id = $1 RETURNING *`, [queueId, status]);
    return res.rows[0];
  }
}
