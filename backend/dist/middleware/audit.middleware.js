"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.logAudit = logAudit;
const db_1 = require("../config/db");
async function logAudit(req, action, module, recordId, description) {
    try {
        const userId = req.user?.userId || null;
        const userEmail = req.user?.email || 'ANONYMOUS';
        const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1';
        await (0, db_1.query)(`INSERT INTO audit_logs (user_id, user_email, action, module, record_id, description, ip_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`, [userId, userEmail, action, module, recordId, description, ipAddress]);
    }
    catch (error) {
        console.error('Failed to log audit event:', error);
    }
}
