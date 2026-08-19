import { Request, Response } from 'express';
import { WardRepository } from '../repositories/ward.repository';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';

export class WardController {
  static async getHierarchy(req: Request, res: Response) {
    try {
      const wards = await WardRepository.getHierarchy();
      return sendSuccess(res, wards, 'Ward hierarchy retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getAvailableBeds(req: Request, res: Response) {
    try {
      const beds = await WardRepository.getAvailableBeds();
      return sendSuccess(res, beds, 'Available beds retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async updateBedStatus(req: Request, res: Response) {
    try {
      const { bedId } = req.params;
      const { status } = req.body;
      const updated = await WardRepository.updateBedStatus(bedId, status);
      await logAudit(req, 'UPDATE_BED_STATUS', 'WARD', bedId, `Updated bed status to ${status}`);
      return sendSuccess(res, updated, 'Bed status updated');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
