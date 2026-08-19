"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppointmentController = void 0;
const appointment_repository_1 = require("../repositories/appointment.repository");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
class AppointmentController {
    static async getAll(req, res) {
        try {
            const { date, doctorId, patientId, status } = req.query;
            const appointments = await appointment_repository_1.AppointmentRepository.getAll({
                date: date,
                doctorId: doctorId,
                patientId: patientId,
                status: status,
            });
            return (0, response_1.sendSuccess)(res, appointments, 'Appointments retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async create(req, res) {
        try {
            const appt = await appointment_repository_1.AppointmentRepository.create(req.body);
            await (0, audit_middleware_1.logAudit)(req, 'CREATE_APPOINTMENT', 'APPOINTMENT', appt.id, `Created appointment ${appt.appointment_number}`);
            return (0, response_1.sendSuccess)(res, appt, 'Appointment booked successfully', 201);
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 400);
        }
    }
    static async updateStatus(req, res) {
        try {
            const { id } = req.params;
            const { status, cancellationReason } = req.body;
            const appt = await appointment_repository_1.AppointmentRepository.updateStatus(id, status, cancellationReason);
            await (0, audit_middleware_1.logAudit)(req, 'UPDATE_APPOINTMENT_STATUS', 'APPOINTMENT', id, `Updated status of ${appt.appointment_number} to ${status}`);
            return (0, response_1.sendSuccess)(res, appt, 'Appointment status updated');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.AppointmentController = AppointmentController;
