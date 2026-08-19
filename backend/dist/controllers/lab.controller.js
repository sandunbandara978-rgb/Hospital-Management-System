"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LabController = void 0;
const lab_repository_1 = require("../repositories/lab.repository");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
class LabController {
    static async getCategories(req, res) {
        try {
            const categories = await lab_repository_1.LabRepository.getCategories();
            return (0, response_1.sendSuccess)(res, categories, 'Lab categories retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getTestTypes(req, res) {
        try {
            const tests = await lab_repository_1.LabRepository.getTestTypes();
            return (0, response_1.sendSuccess)(res, tests, 'Lab test catalog retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getRequests(req, res) {
        try {
            const { status } = req.query;
            const requests = await lab_repository_1.LabRepository.getRequests(status);
            return (0, response_1.sendSuccess)(res, requests, 'Lab requests retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async createRequest(req, res) {
        try {
            const reqRes = await lab_repository_1.LabRepository.createRequest(req.body);
            await (0, audit_middleware_1.logAudit)(req, 'CREATE_LAB_REQUEST', 'LABORATORY', reqRes.id, `Created lab request ${reqRes.request_number}`);
            return (0, response_1.sendSuccess)(res, reqRes, 'Lab request created successfully', 201);
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async submitResult(req, res) {
        try {
            const verifierUserId = req.user?.userId;
            const result = await lab_repository_1.LabRepository.submitResult({ ...req.body, verifierUserId });
            await (0, audit_middleware_1.logAudit)(req, 'SUBMIT_LAB_RESULT', 'LABORATORY', result.id, 'Verified and submitted lab test result');
            return (0, response_1.sendSuccess)(res, result, 'Lab result submitted and verified');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.LabController = LabController;
