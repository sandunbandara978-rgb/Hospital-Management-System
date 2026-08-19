import { Request } from 'express';
import { query } from '../config/db';

export async function logAudit(
  req: Request,
  action: string,
  module: string,
  recordId: string | null,
  description: string
) {
  try {
    const userId = req.user?.userId || null;
    const userEmail = req.user?.email || 'ANONYMOUS';
    const ipAddress = (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1';

    await query(
      `INSERT INTO audit_logs (user_id, user_email, action, module, record_id, description, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [userId, userEmail, action, module, recordId, description, ipAddress]
    );
  } catch (error) {
    console.error('Failed to log audit event:', error);
  }
}
