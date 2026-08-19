"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DoctorRepository = void 0;
const db_1 = require("../config/db");
class DoctorRepository {
    static async getAll() {
        const res = await (0, db_1.query)(`SELECT d.*, u.full_name, u.email, u.phone, dep.name as department_name, dep.code as department_code
       FROM doctors d
       JOIN users u ON d.user_id = u.id
       JOIN departments dep ON d.department_id = dep.id
       ORDER BY u.full_name ASC`);
        return res.rows;
    }
    static async getById(id) {
        const res = await (0, db_1.query)(`SELECT d.*, u.full_name, u.email, u.phone, dep.name as department_name, dep.code as department_code
       FROM doctors d
       JOIN users u ON d.user_id = u.id
       JOIN departments dep ON d.department_id = dep.id
       WHERE d.id = $1`, [id]);
        return res.rows[0] || null;
    }
    static async getByUserId(userId) {
        const res = await (0, db_1.query)(`SELECT d.*, u.full_name, u.email, u.phone, dep.name as department_name, dep.code as department_code
       FROM doctors d
       JOIN users u ON d.user_id = u.id
       JOIN departments dep ON d.department_id = dep.id
       WHERE d.user_id = $1`, [userId]);
        return res.rows[0] || null;
    }
    static async getSchedules(doctorId) {
        const res = await (0, db_1.query)(`SELECT * FROM doctor_schedules WHERE doctor_id = $1 ORDER BY day_of_week ASC`, [doctorId]);
        return res.rows;
    }
    static async getDepartments() {
        const res = await (0, db_1.query)(`SELECT * FROM departments ORDER BY name ASC`);
        return res.rows;
    }
}
exports.DoctorRepository = DoctorRepository;
