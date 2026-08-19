"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WardRepository = void 0;
const db_1 = require("../config/db");
class WardRepository {
    static async getHierarchy() {
        const sql = `
      SELECT w.*,
        (
          SELECT json_agg(r_data ORDER BY r_data.room_number)
          FROM (
            SELECT r.*,
              (
                SELECT json_agg(b ORDER BY b.bed_number)
                FROM beds b
                WHERE b.room_id = r.id
              ) as beds
            FROM rooms r
            WHERE r.ward_id = w.id
          ) r_data
        ) as rooms
      FROM wards w
      ORDER BY w.name ASC
    `;
        const res = await (0, db_1.query)(sql);
        return res.rows;
    }
    static async updateBedStatus(bedId, status) {
        const res = await (0, db_1.query)(`UPDATE beds SET status = $2 WHERE id = $1 RETURNING *`, [bedId, status]);
        return res.rows[0];
    }
    static async getAvailableBeds() {
        const sql = `
      SELECT b.id as bed_id, b.bed_number, r.room_number, r.room_type, w.name as ward_name, w.building, w.floor
      FROM beds b
      JOIN rooms r ON b.room_id = r.id
      JOIN wards w ON r.ward_id = w.id
      WHERE b.status = 'AVAILABLE'
      ORDER BY w.name, r.room_number, b.bed_number
    `;
        const res = await (0, db_1.query)(sql);
        return res.rows;
    }
}
exports.WardRepository = WardRepository;
