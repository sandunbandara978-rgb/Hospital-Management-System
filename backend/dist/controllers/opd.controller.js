"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpdController = void 0;
const opd_repository_1 = require("../repositories/opd.repository");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
class OpdController {
    static async getLiveQueue(req, res) {
        try {
            const { date, doctorId } = req.query;
            const queue = await opd_repository_1.OpdRepository.getLiveQueue(date, doctorId);
            return (0, response_1.sendSuccess)(res, queue, 'OPD queue retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async issueToken(req, res) {
        try {
            const token = await opd_repository_1.OpdRepository.issueToken(req.body);
            await (0, audit_middleware_1.logAudit)(req, 'ISSUE_OPD_TOKEN', 'OPD', token.id, `Issued OPD Token #${token.token_number}`);
            return (0, response_1.sendSuccess)(res, token, 'OPD Token issued successfully', 201);
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async updateStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            const updated = await opd_repository_1.OpdRepository.updateQueueStatus(id, status);
            return (0, response_1.sendSuccess)(res, updated, 'Queue status updated');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.OpdController = OpdController;
