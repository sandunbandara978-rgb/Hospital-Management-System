import { Request, Response } from 'express';
import { DoctorRepository } from '../repositories/doctor.repository';
import { sendSuccess, sendError } from '../utils/response';

export class DoctorController {
  static async getAll(req: Request, res: Response) {
    try {
      const doctors = await DoctorRepository.getAll();
      return sendSuccess(res, doctors, 'Doctors list retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const doctor = await DoctorRepository.getById(id);
      if (!doctor) return sendError(res, 'Doctor not found', 404);
      const schedules = await DoctorRepository.getSchedules(id);
      return sendSuccess(res, { ...doctor, schedules }, 'Doctor retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getDepartments(req: Request, res: Response) {
    try {
      const departments = await DoctorRepository.getDepartments();
      return sendSuccess(res, departments, 'Departments retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
