"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuditController = void 0;
const audit_repository_1 = require("../repositories/audit.repository");
const response_1 = require("../utils/response");
class AuditController {
    static async getAll(req, res) {
        try {
            const page = parseInt(req.query.page, 10) || 1;
            const limit = parseInt(req.query.limit, 10) || 20;
            const moduleFilter = req.query.module;
            const result = await audit_repository_1.AuditRepository.getAll(page, limit, moduleFilter);
            return (0, response_1.sendSuccess)(res, result.logs, 'Audit logs retrieved', 200, {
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
}
exports.AuditController = AuditController;
