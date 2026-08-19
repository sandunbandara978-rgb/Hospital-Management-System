import { Request, Response } from 'express';
import { AdmissionRepository } from '../repositories/admission.repository';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';

export class AdmissionController {
  static async getAll(req: Request, res: Response) {
    try {
      const { status } = req.query;
      const admissions = await AdmissionRepository.getAll(status as string);
      return sendSuccess(res, admissions, 'Admissions retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const admission = await AdmissionRepository.createAdmission(req.body);
      await logAudit(req, 'ADMIT_PATIENT', 'ADMISSION', admission.id, `Admitted patient (${admission.admission_number})`);
      return sendSuccess(res, admission, 'Patient admitted successfully', 201);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async discharge(req: Request, res: Response) {
    try {
      const discharge = await AdmissionRepository.dischargePatient(req.body);
      await logAudit(req, 'DISCHARGE_PATIENT', 'ADMISSION', req.body.admissionId, 'Discharged patient and generated summary');
      return sendSuccess(res, discharge, 'Patient discharged successfully');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
