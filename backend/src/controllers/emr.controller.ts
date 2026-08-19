import { Request, Response } from 'express';
import { EmrRepository } from '../repositories/emr.repository';
import { sendSuccess, sendError } from '../utils/response';

export class EmrController {
  static async getTimeline(req: Request, res: Response) {
    try {
      const { patientId } = req.params;
      const { eventType } = req.query;
      const timeline = await EmrRepository.getPatientTimeline(patientId, eventType as string);
      return sendSuccess(res, timeline, 'EMR timeline retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
