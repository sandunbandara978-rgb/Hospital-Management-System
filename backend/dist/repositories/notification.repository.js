"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationRepository = void 0;
const db_1 = require("../config/db");
class NotificationRepository {
    static async getByUserId(userId) {
        const res = await (0, db_1.query)(`SELECT * FROM notifications WHERE user_id = $1 OR user_id IS NULL ORDER BY created_at DESC LIMIT 50`, [userId]);
        return res.rows;
    }
    static async markAsRead(id) {
        await (0, db_1.query)(`UPDATE notifications SET is_read = true WHERE id = $1`, [id]);
    }
    static async create(userId, title, message, type) {
        const res = await (0, db_1.query)(`INSERT INTO notifications (user_id, title, message, type) VALUES ($1, $2, $3, $4) RETURNING *`, [userId, title, message, type]);
        return res.rows[0];
    }
}
exports.NotificationRepository = NotificationRepository;
