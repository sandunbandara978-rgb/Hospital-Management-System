"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmergencyController = void 0;
const emergency_repository_1 = require("../repositories/emergency.repository");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
class EmergencyController {
    static async getAll(req, res) {
        try {
            const { status } = req.query;
            const cases = await emergency_repository_1.EmergencyRepository.getAll(status);
            return (0, response_1.sendSuccess)(res, cases, 'Emergency cases retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async create(req, res) {
        try {
            const emergency = await emergency_repository_1.EmergencyRepository.create(req.body);
            await (0, audit_middleware_1.logAudit)(req, 'CREATE_EMERGENCY_CASE', 'EMERGENCY', emergency.id, `Emergency triage registered [${emergency.triage_level}]`);
            return (0, response_1.sendSuccess)(res, emergency, 'Emergency triage registered', 201);
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async updateStatus(req, res) {
        try {
            const { id } = req.params;
            const { status, doctorId, bedId } = req.body;
            const updated = await emergency_repository_1.EmergencyRepository.updateStatus(id, status, doctorId, bedId);
            return (0, response_1.sendSuccess)(res, updated, 'Emergency case status updated');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.EmergencyController = EmergencyController;
