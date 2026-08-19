import { Request, Response } from 'express';
import { AppointmentRepository } from '../repositories/appointment.repository';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';

export class AppointmentController {
  static async getAll(req: Request, res: Response) {
    try {
      const { date, doctorId, patientId, status } = req.query;
      const appointments = await AppointmentRepository.getAll({
        date: date as string,
        doctorId: doctorId as string,
        patientId: patientId as string,
        status: status as string,
      });
      return sendSuccess(res, appointments, 'Appointments retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async create(req: Request, res: Response) {
    try {
      const appt = await AppointmentRepository.create(req.body);
      await logAudit(req, 'CREATE_APPOINTMENT', 'APPOINTMENT', appt.id, `Created appointment ${appt.appointment_number}`);
      return sendSuccess(res, appt, 'Appointment booked successfully', 201);
    } catch (error: any) {
      return sendError(res, error.message, 400);
    }
  }

  static async updateStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status, cancellationReason } = req.body;
      const appt = await AppointmentRepository.updateStatus(id, status, cancellationReason);
      await logAudit(req, 'UPDATE_APPOINTMENT_STATUS', 'APPOINTMENT', id, `Updated status of ${appt.appointment_number} to ${status}`);
      return sendSuccess(res, appt, 'Appointment status updated');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
