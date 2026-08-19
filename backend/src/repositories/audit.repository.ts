import { query } from '../config/db';

export class AuditRepository {
  static async getAll(page = 1, limit = 20, moduleFilter?: string) {
    const offset = (page - 1) * limit;
    let sql = `SELECT * FROM audit_logs WHERE 1=1`;
    const params: any[] = [];

    if (moduleFilter) {
      params.push(moduleFilter);
      sql += ` AND module = $${params.length}`;
    }

    const countRes = await query(`SELECT COUNT(*) as count FROM audit_logs`);
    const total = parseInt(countRes.rows[0].count, 10);

    params.push(limit, offset);
    sql += ` ORDER BY created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`;

    const res = await query(sql, params);
    return {
      logs: res.rows,
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    };
  }
}
