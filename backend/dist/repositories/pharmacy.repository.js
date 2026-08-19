"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PharmacyRepository = void 0;
const db_1 = require("../config/db");
class PharmacyRepository {
    static async getMedicines() {
        const sql = `
      SELECT m.*,
             COALESCE(SUM(mb.quantity), 0) as total_stock,
             (
               SELECT json_agg(mb_sub ORDER BY mb_sub.expiry_date ASC)
               FROM medicine_batches mb_sub
               WHERE mb_sub.medicine_id = m.id
             ) as batches
      FROM medicines m
      LEFT JOIN medicine_batches mb ON m.id = mb.medicine_id
      GROUP BY m.id
      ORDER BY m.name ASC
    `;
        const res = await (0, db_1.query)(sql);
        return res.rows;
    }
    static async getPrescriptions(statusFilter) {
        let sql = `
      SELECT rx.*,
             p.full_name as patient_name, p.patient_number, p.phone as patient_phone,
             u.full_name as doctor_name,
             (
               SELECT json_agg(
                 json_build_object(
                   'item_id', pi.id,
                   'medicine_id', m.id,
                   'medicine_code', m.code,
                   'medicine_name', m.name,
                   'dosage', pi.dosage,
                   'frequency', pi.frequency,
                   'duration_days', pi.duration_days,
                   'quantity', pi.quantity,
                   'unit_price', m.unit_price,
                   'status', pi.status
                 )
               )
               FROM prescription_items pi
               JOIN medicines m ON pi.medicine_id = m.id
               WHERE pi.prescription_id = rx.id
             ) as items
      FROM prescriptions rx
      JOIN patients p ON rx.patient_id = p.id
      JOIN doctors d ON rx.doctor_id = d.id
      JOIN users u ON d.user_id = u.id
      WHERE 1=1
    `;
        const params = [];
        if (statusFilter) {
            params.push(statusFilter);
            sql += ` AND rx.status = $1`;
        }
        sql += ` ORDER BY rx.created_at DESC`;
        const res = await (0, db_1.query)(sql, params);
        return res.rows;
    }
    static async getLowStockAlerts() {
        const sql = `
      SELECT m.id, m.code, m.name, m.min_stock_level, COALESCE(SUM(mb.quantity), 0) as current_stock
      FROM medicines m
      LEFT JOIN medicine_batches mb ON m.id = mb.medicine_id
      GROUP BY m.id
      HAVING COALESCE(SUM(mb.quantity), 0) <= m.min_stock_level
    `;
        const res = await (0, db_1.query)(sql);
        return res.rows;
    }
    static async getExpiringAlerts(days = 60) {
        const sql = `
      SELECT mb.id as batch_id, mb.batch_number, mb.quantity, mb.expiry_date, m.name as medicine_name, m.code as medicine_code
      FROM medicine_batches mb
      JOIN medicines m ON mb.medicine_id = m.id
      WHERE mb.expiry_date <= (CURRENT_DATE + INTERVAL '1 day' * $1)
      ORDER BY mb.expiry_date ASC
    `;
        const res = await (0, db_1.query)(sql, [days]);
        return res.rows;
    }
    static async dispensePrescription(prescriptionId, dispensedByUserId) {
        const client = await (0, db_1.getClient)();
        try {
            await client.query('BEGIN');
            const itemsRes = await client.query(`SELECT pi.*, m.unit_price, rx.patient_id
         FROM prescription_items pi
         JOIN prescriptions rx ON pi.prescription_id = rx.id
         JOIN medicines m ON pi.medicine_id = m.id
         WHERE pi.prescription_id = $1 AND pi.status = 'PENDING'`, [prescriptionId]);
            for (const item of itemsRes.rows) {
                const totalPrice = item.quantity * parseFloat(item.unit_price);
                // Deduct from batches
                const batchesRes = await client.query(`SELECT id, quantity FROM medicine_batches WHERE medicine_id = $1 AND quantity > 0 ORDER BY expiry_date ASC`, [item.medicine_id]);
                let remainingToDeduct = item.quantity;
                for (const batch of batchesRes.rows) {
                    if (remainingToDeduct <= 0)
                        break;
                    const deduct = Math.min(batch.quantity, remainingToDeduct);
                    await client.query(`UPDATE medicine_batches SET quantity = quantity - $1 WHERE id = $2`, [deduct, batch.id]);
                    remainingToDeduct -= deduct;
                }
                // Insert dispensing record
                await client.query(`INSERT INTO medicine_dispensing (prescription_item_id, medicine_id, patient_id, quantity, total_price, dispensed_by_id)
           VALUES ($1, $2, $3, $4, $5, $6)`, [item.id, item.medicine_id, item.patient_id, item.quantity, totalPrice, dispensedByUserId]);
                // Mark item as DISPENSED
                await client.query(`UPDATE prescription_items SET status = 'DISPENSED' WHERE id = $1`, [item.id]);
            }
            // Mark prescription as DISPENSED
            await client.query(`UPDATE prescriptions SET status = 'DISPENSED' WHERE id = $1`, [prescriptionId]);
            await client.query('COMMIT');
            return { success: true, message: 'Prescription medicines dispensed successfully' };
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
exports.PharmacyRepository = PharmacyRepository;
