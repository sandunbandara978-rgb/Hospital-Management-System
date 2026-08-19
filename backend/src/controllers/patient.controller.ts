import { Request, Response } from 'express';
import { PatientRepository } from '../repositories/patient.repository';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';

export class PatientController {
  static async getAll(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 10;
      const search = (req.query.search as string) || '';

      const result = await PatientRepository.getAll(page, limit, search);
      return sendSuccess(res, result.patients, 'Patients retrieved', 200, {
        total: result.total,
        page: result.page,
        limit: result.limit,
        pages: result.pages,
      });
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const details = await PatientRepository.getPatientFullDetails(id);
      if (!details) return sendError(res, 'Patient not found', 404);
      return sendSuccess(res, details, 'Patient details retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const patient = await PatientRepository.create(req.body);
      await logAudit(req, 'CREATE_PATIENT', 'PATIENT', patient.id, `Created patient ${patient.full_name} (${patient.patient_number})`);
      return sendSuccess(res, patient, 'Patient registered successfully', 201);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const patient = await PatientRepository.update(id, req.body);
      await logAudit(req, 'UPDATE_PATIENT', 'PATIENT', id, `Updated patient profile ${patient.patient_number}`);
      return sendSuccess(res, patient, 'Patient updated successfully');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
