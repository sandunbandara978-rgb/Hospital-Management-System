"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthRepository = void 0;
const db_1 = require("../config/db");
class AuthRepository {
    static async findUserByEmail(email) {
        const res = await (0, db_1.query)(`SELECT u.*, r.name as role_name, r.id as role_id
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.email = $1`, [email]);
        return res.rows[0] || null;
    }
    static async findUserById(id) {
        const res = await (0, db_1.query)(`SELECT u.id, u.email, u.full_name, u.phone, u.is_active, u.created_at, r.name as role, r.id as role_id
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = $1`, [id]);
        return res.rows[0] || null;
    }
    static async updateLastLogin(id) {
        await (0, db_1.query)(`UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1`, [id]);
    }
    static async createUser(email, passwordHash, fullName, phone, roleName) {
        const roleRes = await (0, db_1.query)(`SELECT id FROM roles WHERE name = $1`, [roleName]);
        if (roleRes.rows.length === 0) {
            throw new Error(`Role ${roleName} not found`);
        }
        const roleId = roleRes.rows[0].id;
        const userRes = await (0, db_1.query)(`INSERT INTO users (email, password_hash, full_name, phone, role_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, email, full_name, phone, created_at`, [email, passwordHash, fullName, phone, roleId]);
        return userRes.rows[0];
    }
}
exports.AuthRepository = AuthRepository;
