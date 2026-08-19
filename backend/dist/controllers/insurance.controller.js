"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InsuranceController = void 0;
const insurance_repository_1 = require("../repositories/insurance.repository");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
class InsuranceController {
    static async getClaims(req, res) {
        try {
            const { status } = req.query;
            const claims = await insurance_repository_1.InsuranceRepository.getClaims(status);
            return (0, response_1.sendSuccess)(res, claims, 'Insurance claims retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async submitClaim(req, res) {
        try {
            const claim = await insurance_repository_1.InsuranceRepository.submitClaim(req.body);
            await (0, audit_middleware_1.logAudit)(req, 'SUBMIT_INSURANCE_CLAIM', 'INSURANCE', claim.id, `Submitted claim ${claim.claim_number}`);
            return (0, response_1.sendSuccess)(res, claim, 'Insurance claim submitted successfully', 201);
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async updateStatus(req, res) {
        try {
            const { id } = req.params;
            const { status, approvedAmount, remarks } = req.body;
            const claim = await insurance_repository_1.InsuranceRepository.updateClaimStatus(id, status, approvedAmount, remarks);
            await (0, audit_middleware_1.logAudit)(req, 'UPDATE_CLAIM_STATUS', 'INSURANCE', id, `Updated claim status to ${status}`);
            return (0, response_1.sendSuccess)(res, claim, 'Insurance claim status updated');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.InsuranceController = InsuranceController;
