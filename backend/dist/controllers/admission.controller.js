"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AdmissionController = void 0;
const admission_repository_1 = require("../repositories/admission.repository");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
class AdmissionController {
    static async getAll(req, res) {
        try {
            const { status } = req.query;
            const admissions = await admission_repository_1.AdmissionRepository.getAll(status);
            return (0, response_1.sendSuccess)(res, admissions, 'Admissions retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async create(req, res) {
        try {
            const admission = await admission_repository_1.AdmissionRepository.createAdmission(req.body);
            await (0, audit_middleware_1.logAudit)(req, 'ADMIT_PATIENT', 'ADMISSION', admission.id, `Admitted patient (${admission.admission_number})`);
            return (0, response_1.sendSuccess)(res, admission, 'Patient admitted successfully', 201);
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async discharge(req, res) {
        try {
            const discharge = await admission_repository_1.AdmissionRepository.dischargePatient(req.body);
            await (0, audit_middleware_1.logAudit)(req, 'DISCHARGE_PATIENT', 'ADMISSION', req.body.admissionId, 'Discharged patient and generated summary');
            return (0, response_1.sendSuccess)(res, discharge, 'Patient discharged successfully');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.AdmissionController = AdmissionController;
