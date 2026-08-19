"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PatientController = void 0;
const patient_repository_1 = require("../repositories/patient.repository");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
class PatientController {
    static async getAll(req, res) {
        try {
            const page = parseInt(req.query.page, 10) || 1;
            const limit = parseInt(req.query.limit, 10) || 10;
            const search = req.query.search || '';
            const result = await patient_repository_1.PatientRepository.getAll(page, limit, search);
            return (0, response_1.sendSuccess)(res, result.patients, 'Patients retrieved', 200, {
                total: result.total,
                page: result.page,
                limit: result.limit,
                pages: result.pages,
            });
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getById(req, res) {
        try {
            const { id } = req.params;
            const details = await patient_repository_1.PatientRepository.getPatientFullDetails(id);
            if (!details)
                return (0, response_1.sendError)(res, 'Patient not found', 404);
            return (0, response_1.sendSuccess)(res, details, 'Patient details retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async create(req, res) {
        try {
            const patient = await patient_repository_1.PatientRepository.create(req.body);
            await (0, audit_middleware_1.logAudit)(req, 'CREATE_PATIENT', 'PATIENT', patient.id, `Created patient ${patient.full_name} (${patient.patient_number})`);
            return (0, response_1.sendSuccess)(res, patient, 'Patient registered successfully', 201);
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async update(req, res) {
        try {
            const { id } = req.params;
            const patient = await patient_repository_1.PatientRepository.update(id, req.body);
            await (0, audit_middleware_1.logAudit)(req, 'UPDATE_PATIENT', 'PATIENT', id, `Updated patient profile ${patient.patient_number}`);
            return (0, response_1.sendSuccess)(res, patient, 'Patient updated successfully');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.PatientController = PatientController;
