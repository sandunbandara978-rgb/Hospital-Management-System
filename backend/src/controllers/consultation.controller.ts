import { Request, Response } from 'express';
import { ConsultationRepository } from '../repositories/consultation.repository';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';

export class ConsultationController {
  static async getByPatient(req: Request, res: Response) {
    try {
      const { patientId } = req.params;
      const consultations = await ConsultationRepository.getByPatientId(patientId);
      return sendSuccess(res, consultations, 'Consultations retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const consultation = await ConsultationRepository.getById(id);
      if (!consultation) return sendError(res, 'Consultation not found', 404);
      return sendSuccess(res, consultation, 'Consultation retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const consultation = await ConsultationRepository.createConsultation(req.body);
      await logAudit(req, 'CREATE_CONSULTATION', 'CONSULTATION', consultation.id, `Created consultation diagnosis: ${consultation.diagnosis}`);
      return sendSuccess(res, consultation, 'Consultation recorded successfully', 201);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
