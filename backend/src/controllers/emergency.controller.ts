import { Request, Response } from 'express';
import { EmergencyRepository } from '../repositories/emergency.repository';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';

export class EmergencyController {
  static async getAll(req: Request, res: Response) {
    try {
      const { status } = req.query;
      const cases = await EmergencyRepository.getAll(status as string);
      return sendSuccess(res, cases, 'Emergency cases retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const emergency = await EmergencyRepository.create(req.body);
      await logAudit(req, 'CREATE_EMERGENCY_CASE', 'EMERGENCY', emergency.id, `Emergency triage registered [${emergency.triage_level}]`);
      return sendSuccess(res, emergency, 'Emergency triage registered', 201);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async updateStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status, doctorId, bedId } = req.body;
      const updated = await EmergencyRepository.updateStatus(id, status, doctorId, bedId);
      return sendSuccess(res, updated, 'Emergency case status updated');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
