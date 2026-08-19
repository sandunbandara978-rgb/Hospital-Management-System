"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DoctorController = void 0;
const doctor_repository_1 = require("../repositories/doctor.repository");
const response_1 = require("../utils/response");
class DoctorController {
    static async getAll(req, res) {
        try {
            const doctors = await doctor_repository_1.DoctorRepository.getAll();
            return (0, response_1.sendSuccess)(res, doctors, 'Doctors list retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getById(req, res) {
        try {
            const { id } = req.params;
            const doctor = await doctor_repository_1.DoctorRepository.getById(id);
            if (!doctor)
                return (0, response_1.sendError)(res, 'Doctor not found', 404);
            const schedules = await doctor_repository_1.DoctorRepository.getSchedules(id);
            return (0, response_1.sendSuccess)(res, { ...doctor, schedules }, 'Doctor retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getDepartments(req, res) {
        try {
            const departments = await doctor_repository_1.DoctorRepository.getDepartments();
            return (0, response_1.sendSuccess)(res, departments, 'Departments retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.DoctorController = DoctorController;
