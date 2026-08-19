import { Request, Response } from 'express';
import { PharmacyRepository } from '../repositories/pharmacy.repository';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';

export class PharmacyController {
  static async getMedicines(req: Request, res: Response) {
    try {
      const medicines = await PharmacyRepository.getMedicines();
      return sendSuccess(res, medicines, 'Medicines list retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getPrescriptions(req: Request, res: Response) {
    try {
      const { status } = req.query;
      const prescriptions = await PharmacyRepository.getPrescriptions(status as string);
      return sendSuccess(res, prescriptions, 'Prescriptions list retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getAlerts(req: Request, res: Response) {
    try {
      const [lowStock, expiring] = await Promise.all([
        PharmacyRepository.getLowStockAlerts(),
        PharmacyRepository.getExpiringAlerts(),
      ]);
      return sendSuccess(res, { lowStock, expiring }, 'Pharmacy inventory alerts retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async dispense(req: Request, res: Response) {
    try {
      const { prescriptionId } = req.params;
      const dispensedByUserId = req.user?.userId!;
      const result = await PharmacyRepository.dispensePrescription(prescriptionId, dispensedByUserId);
      await logAudit(req, 'DISPENSE_MEDICINES', 'PHARMACY', prescriptionId, 'Dispensed prescription medicines');
      return sendSuccess(res, result, 'Prescription dispensed successfully');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
