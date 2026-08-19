"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConsultationController = void 0;
const consultation_repository_1 = require("../repositories/consultation.repository");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
class ConsultationController {
    static async getByPatient(req, res) {
        try {
            const { patientId } = req.params;
            const consultations = await consultation_repository_1.ConsultationRepository.getByPatientId(patientId);
            return (0, response_1.sendSuccess)(res, consultations, 'Consultations retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getById(req, res) {
        try {
            const { id } = req.params;
            const consultation = await consultation_repository_1.ConsultationRepository.getById(id);
            if (!consultation)
                return (0, response_1.sendError)(res, 'Consultation not found', 404);
            return (0, response_1.sendSuccess)(res, consultation, 'Consultation retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async create(req, res) {
        try {
            const consultation = await consultation_repository_1.ConsultationRepository.createConsultation(req.body);
            await (0, audit_middleware_1.logAudit)(req, 'CREATE_CONSULTATION', 'CONSULTATION', consultation.id, `Created consultation diagnosis: ${consultation.diagnosis}`);
            return (0, response_1.sendSuccess)(res, consultation, 'Consultation recorded successfully', 201);
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.ConsultationController = ConsultationController;
