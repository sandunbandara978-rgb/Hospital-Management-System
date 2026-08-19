"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LabRepository = void 0;
const db_1 = require("../config/db");
class LabRepository {
    static async getCategories() {
        const res = await (0, db_1.query)(`SELECT * FROM lab_test_categories ORDER BY name ASC`);
        return res.rows;
    }
    static async getTestTypes() {
        const res = await (0, db_1.query)(`SELECT tt.*, cat.name as category_name
       FROM lab_test_types tt
       JOIN lab_test_categories cat ON tt.category_id = cat.id
       ORDER BY tt.name ASC`);
        return res.rows;
    }
    static async getRequests(statusFilter) {
        let sql = `
      SELECT lr.*,
             p.full_name as patient_name, p.patient_number,
             u.full_name as doctor_name,
             (
               SELECT json_agg(
                 json_build_object(
                   'result_id', res.id,
                   'test_code', tt.code,
                   'test_name', tt.name,
                   'result_value', res.result_value,
                   'reference_range', COALESCE(res.reference_range, tt.reference_range),
                   'unit', COALESCE(res.unit, tt.unit),
                   'is_abnormal', res.is_abnormal,
                   'remarks', res.remarks,
                   'verified_by', vu.full_name,
                   'verified_at', res.verified_at
                 )
               )
               FROM lab_results res
               JOIN lab_test_types tt ON res.test_type_id = tt.id
               LEFT JOIN users vu ON res.verified_by_id = vu.id
               WHERE res.lab_request_id = lr.id
             ) as test_results
      FROM lab_requests lr
      JOIN patients p ON lr.patient_id = p.id
      JOIN doctors d ON lr.doctor_id = d.id
      JOIN users u ON d.user_id = u.id
      WHERE 1=1
    `;
        const params = [];
        if (statusFilter) {
            params.push(statusFilter);
            sql += ` AND lr.status = $1`;
        }
        sql += ` ORDER BY CASE WHEN lr.priority = 'STAT' THEN 1 WHEN lr.priority = 'URGENT' THEN 2 ELSE 3 END, lr.created_at DESC`;
        const res = await (0, db_1.query)(sql, params);
        return res.rows;
    }
    static async createRequest(data) {
        const client = await (0, db_1.getClient)();
        try {
            await client.query('BEGIN');
            const year = new Date().getFullYear();
            const reqNum = `LR-${year}-${Math.floor(100000 + Math.random() * 900000)}`;
            const reqRes = await client.query(`INSERT INTO lab_requests (request_number, patient_id, doctor_id, priority, status)
         VALUES ($1, $2, $3, $4, 'REQUESTED')
         RETURNING *`, [reqNum, data.patientId, data.doctorId, data.priority || 'NORMAL']);
            const req = reqRes.rows[0];
            for (const tid of data.testTypeIds) {
                await client.query(`INSERT INTO lab_results (lab_request_id, test_type_id, result_value, is_abnormal)
           VALUES ($1, $2, 'PENDING', false)`, [req.id, tid]);
            }
            await client.query('COMMIT');
            return req;
        }
        catch (err) {
            await client.query('ROLLBACK');
            throw err;
        }
        finally {
            client.release();
        }
    }
    static async submitResult(data) {
        const res = await (0, db_1.query)(`UPDATE lab_results
       SET result_value = $2,
           is_abnormal = COALESCE($3, is_abnormal),
           remarks = COALESCE($4, remarks),
           verified_by_id = $5,
           verified_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`, [data.resultId, data.resultValue, data.isAbnormal || false, data.remarks || null, data.verifierUserId]);
        // Update parent request status to COMPLETED if all items verified
        if (res.rows.length > 0) {
            const reqId = res.rows[0].lab_request_id;
            const pendingCount = await (0, db_1.query)(`SELECT COUNT(*) as count FROM lab_results WHERE lab_request_id = $1 AND verified_at IS NULL`, [reqId]);
            if (parseInt(pendingCount.rows[0].count, 10) === 0) {
                await (0, db_1.query)(`UPDATE lab_requests SET status = 'COMPLETED' WHERE id = $1`, [reqId]);
            }
            else {
                await (0, db_1.query)(`UPDATE lab_requests SET status = 'PROCESSING' WHERE id = $1`, [reqId]);
            }
        }
        return res.rows[0];
    }
}
exports.LabRepository = LabRepository;
