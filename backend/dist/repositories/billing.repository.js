"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingRepository = void 0;
const db_1 = require("../config/db");
class BillingRepository {
    static async generateInvoiceNumber() {
        const year = new Date().getFullYear();
        const countRes = await (0, db_1.query)(`SELECT COUNT(*) as count FROM invoices`);
        const count = parseInt(countRes.rows[0].count, 10) + 1;
        return `INV-${year}-${count.toString().padStart(5, '0')}`;
    }
    static async generatePaymentNumber() {
        const year = new Date().getFullYear();
        const countRes = await (0, db_1.query)(`SELECT COUNT(*) as count FROM payments`);
        const count = parseInt(countRes.rows[0].count, 10) + 1;
        return `PAY-${year}-${count.toString().padStart(5, '0')}`;
    }
    static async getServices() {
        const res = await (0, db_1.query)(`SELECT * FROM services ORDER BY name ASC`);
        return res.rows;
    }
    static async getInvoices(patientId, statusFilter) {
        let sql = `
      SELECT inv.*,
             p.full_name as patient_name, p.patient_number, p.phone as patient_phone,
             (
               SELECT json_agg(ii.*) FROM invoice_items ii WHERE ii.invoice_id = inv.id
             ) as items,
             (
               SELECT json_agg(pay.*) FROM payments pay WHERE pay.invoice_id = inv.id
             ) as payments
      FROM invoices inv
      JOIN patients p ON inv.patient_id = p.id
      WHERE 1=1
    `;
        const params = [];
        if (patientId) {
            params.push(patientId);
            sql += ` AND inv.patient_id = $${params.length}`;
        }
        if (statusFilter) {
            params.push(statusFilter);
            sql += ` AND inv.status = $${params.length}`;
        }
        sql += ` ORDER BY inv.created_at DESC`;
        const res = await (0, db_1.query)(sql, params);
        return res.rows;
    }
    static async getInvoiceById(id) {
        const sql = `
      SELECT inv.*,
             p.full_name as patient_name, p.patient_number, p.phone as patient_phone, p.email as patient_email, p.address as patient_address,
             (
               SELECT json_agg(ii.*) FROM invoice_items ii WHERE ii.invoice_id = inv.id
             ) as items,
             (
               SELECT json_agg(pay.*) FROM payments pay WHERE pay.invoice_id = inv.id
             ) as payments
      FROM invoices inv
      JOIN patients p ON inv.patient_id = p.id
      WHERE inv.id = $1
    `;
        const res = await (0, db_1.query)(sql, [id]);
        return res.rows[0] || null;
    }
    static async createInvoice(data) {
        const client = await (0, db_1.getClient)();
        try {
            await client.query('BEGIN');
            const invNumber = await this.generateInvoiceNumber();
            let totalAmount = 0;
            for (const item of data.items) {
                totalAmount += item.quantity * item.unitPrice;
            }
            const discount = data.discountAmount || 0;
            const tax = data.taxAmount || 0;
            const netAmount = totalAmount - discount + tax;
            const invRes = await client.query(`INSERT INTO invoices (invoice_number, patient_id, total_amount, discount_amount, tax_amount, net_amount, paid_amount, due_amount, status)
         VALUES ($1, $2, $3, $4, $5, $6, 0.00, $6, 'PENDING')
         RETURNING *`, [invNumber, data.patientId, totalAmount, discount, tax, netAmount]);
            const invoice = invRes.rows[0];
            for (const item of data.items) {
                const itemTotal = item.quantity * item.unitPrice;
                await client.query(`INSERT INTO invoice_items (invoice_id, service_id, description, quantity, unit_price, total_price)
           VALUES ($1, $2, $3, $4, $5, $6)`, [invoice.id, item.serviceId || null, item.description, item.quantity, item.unitPrice, itemTotal]);
            }
            await client.query('COMMIT');
            return invoice;
        }
        catch (err) {
            await client.query('ROLLBACK');
            throw err;
        }
        finally {
            client.release();
        }
    }
    static async recordPayment(data) {
        const client = await (0, db_1.getClient)();
        try {
            await client.query('BEGIN');
            const invRes = await client.query(`SELECT net_amount, paid_amount FROM invoices WHERE id = $1`, [data.invoiceId]);
            if (invRes.rows.length === 0) {
                throw new Error('Invoice not found');
            }
            const currentPaid = parseFloat(invRes.rows[0].paid_amount);
            const netAmount = parseFloat(invRes.rows[0].net_amount);
            const newPaid = currentPaid + data.amount;
            const newDue = Math.max(0, netAmount - newPaid);
            const newStatus = newDue === 0 ? 'PAID' : newPaid > 0 ? 'PARTIALLY_PAID' : 'PENDING';
            // 1. Insert Payment Record
            const payNum = await this.generatePaymentNumber();
            const payRes = await client.query(`INSERT INTO payments (payment_number, invoice_id, amount, payment_method, reference_number, received_by_id)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`, [payNum, data.invoiceId, data.amount, data.paymentMethod, data.referenceNumber || null, data.receivedByUserId]);
            // 2. Update Invoice balance & status
            await client.query(`UPDATE invoices SET paid_amount = $2, due_amount = $3, status = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $1`, [data.invoiceId, newPaid, newDue, newStatus]);
            await client.query('COMMIT');
            return payRes.rows[0];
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
exports.BillingRepository = BillingRepository;
