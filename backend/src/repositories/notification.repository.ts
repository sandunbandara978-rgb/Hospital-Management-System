import { query } from '../config/db';

export class NotificationRepository {
  static async getByUserId(userId: string) {
    const res = await query(
      `SELECT * FROM notifications WHERE user_id = $1 OR user_id IS NULL ORDER BY created_at DESC LIMIT 50`,
      [userId]
    );
    return res.rows;
  }

  static async markAsRead(id: string) {
    await query(`UPDATE notifications SET is_read = true WHERE id = $1`, [id]);
  }

  static async create(userId: string | null, title: string, message: string, type: string) {
    const res = await query(
      `INSERT INTO notifications (user_id, title, message, type) VALUES ($1, $2, $3, $4) RETURNING *`,
      [userId, title, message, type]
    );
    return res.rows[0];
  }
}
