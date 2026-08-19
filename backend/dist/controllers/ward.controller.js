"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WardController = void 0;
const ward_repository_1 = require("../repositories/ward.repository");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
class WardController {
    static async getHierarchy(req, res) {
        try {
            const wards = await ward_repository_1.WardRepository.getHierarchy();
            return (0, response_1.sendSuccess)(res, wards, 'Ward hierarchy retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getAvailableBeds(req, res) {
        try {
            const beds = await ward_repository_1.WardRepository.getAvailableBeds();
            return (0, response_1.sendSuccess)(res, beds, 'Available beds retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async updateBedStatus(req, res) {
        try {
            const { bedId } = req.params;
            const { status } = req.body;
            const updated = await ward_repository_1.WardRepository.updateBedStatus(bedId, status);
            await (0, audit_middleware_1.logAudit)(req, 'UPDATE_BED_STATUS', 'WARD', bedId, `Updated bed status to ${status}`);
            return (0, response_1.sendSuccess)(res, updated, 'Bed status updated');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.WardController = WardController;
