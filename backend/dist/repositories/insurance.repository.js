"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InsuranceRepository = void 0;
const db_1 = require("../config/db");
class InsuranceRepository {
    static async generateClaimNumber() {
        const year = new Date().getFullYear();
        const countRes = await (0, db_1.query)(`SELECT COUNT(*) as count FROM insurance_claims`);
        const count = parseInt(countRes.rows[0].count, 10) + 1;
        return `CLM-${year}-${count.toString().padStart(5, '0')}`;
    }
    static async getClaims(statusFilter) {
        let sql = `
      SELECT ic.*,
             inv.invoice_number, inv.net_amount,
             pi.provider_name, pi.policy_number,
             p.full_name as patient_name, p.patient_number
      FROM insurance_claims ic
      JOIN invoices inv ON ic.invoice_id = inv.id
      JOIN patient_insurance pi ON ic.patient_insurance_id = pi.id
      JOIN patients p ON inv.patient_id = p.id
      WHERE 1=1
    `;
        const params = [];
        if (statusFilter) {
            params.push(statusFilter);
            sql += ` AND ic.status = $1`;
        }
        sql += ` ORDER BY ic.submitted_at DESC`;
        const res = await (0, db_1.query)(sql, params);
        return res.rows;
    }
    static async submitClaim(data) {
        const claimNum = await this.generateClaimNumber();
        const res = await (0, db_1.query)(`INSERT INTO insurance_claims (claim_number, invoice_id, patient_insurance_id, claim_amount, status, remarks)
       VALUES ($1, $2, $3, $4, 'SUBMITTED', $5)
       RETURNING *`, [claimNum, data.invoiceId, data.patientInsuranceId, data.claimAmount, data.remarks || null]);
        return res.rows[0];
    }
    static async updateClaimStatus(id, status, approvedAmount, remarks) {
        const settledAt = ['APPROVED', 'REJECTED', 'SETTLED'].includes(status) ? 'CURRENT_TIMESTAMP' : 'NULL';
        const res = await (0, db_1.query)(`UPDATE insurance_claims
       SET status = $2,
           approved_amount = COALESCE($3, approved_amount),
           remarks = COALESCE($4, remarks),
           settled_at = ${settledAt}
       WHERE id = $1
       RETURNING *`, [id, status, approvedAmount || 0, remarks || null]);
        return res.rows[0];
    }
}
exports.InsuranceRepository = InsuranceRepository;
