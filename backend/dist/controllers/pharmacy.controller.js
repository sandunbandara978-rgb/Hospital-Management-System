"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PharmacyController = void 0;
const pharmacy_repository_1 = require("../repositories/pharmacy.repository");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
class PharmacyController {
    static async getMedicines(req, res) {
        try {
            const medicines = await pharmacy_repository_1.PharmacyRepository.getMedicines();
            return (0, response_1.sendSuccess)(res, medicines, 'Medicines list retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getPrescriptions(req, res) {
        try {
            const { status } = req.query;
            const prescriptions = await pharmacy_repository_1.PharmacyRepository.getPrescriptions(status);
            return (0, response_1.sendSuccess)(res, prescriptions, 'Prescriptions list retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getAlerts(req, res) {
        try {
            const [lowStock, expiring] = await Promise.all([
                pharmacy_repository_1.PharmacyRepository.getLowStockAlerts(),
                pharmacy_repository_1.PharmacyRepository.getExpiringAlerts(),
            ]);
            return (0, response_1.sendSuccess)(res, { lowStock, expiring }, 'Pharmacy inventory alerts retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async dispense(req, res) {
        try {
            const { prescriptionId } = req.params;
            const dispensedByUserId = req.user?.userId;
            const result = await pharmacy_repository_1.PharmacyRepository.dispensePrescription(prescriptionId, dispensedByUserId);
            await (0, audit_middleware_1.logAudit)(req, 'DISPENSE_MEDICINES', 'PHARMACY', prescriptionId, 'Dispensed prescription medicines');
            return (0, response_1.sendSuccess)(res, result, 'Prescription dispensed successfully');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.PharmacyController = PharmacyController;
