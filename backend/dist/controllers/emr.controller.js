"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmrController = void 0;
const emr_repository_1 = require("../repositories/emr.repository");
const response_1 = require("../utils/response");
class EmrController {
    static async getTimeline(req, res) {
        try {
            const { patientId } = req.params;
            const { eventType } = req.query;
            const timeline = await emr_repository_1.EmrRepository.getPatientTimeline(patientId, eventType);
            return (0, response_1.sendSuccess)(res, timeline, 'EMR timeline retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.EmrController = EmrController;
