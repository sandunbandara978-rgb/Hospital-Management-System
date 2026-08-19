import { Request, Response } from 'express';
import { OpdRepository } from '../repositories/opd.repository';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';

export class OpdController {
  static async getLiveQueue(req: Request, res: Response) {
    try {
      const { date, doctorId } = req.query;
      const queue = await OpdRepository.getLiveQueue(date as string, doctorId as string);
      return sendSuccess(res, queue, 'OPD queue retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async issueToken(req: Request, res: Response) {
    try {
      const token = await OpdRepository.issueToken(req.body);
      await logAudit(req, 'ISSUE_OPD_TOKEN', 'OPD', token.id, `Issued OPD Token #${token.token_number}`);
      return sendSuccess(res, token, 'OPD Token issued successfully', 201);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async updateStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const updated = await OpdRepository.updateQueueStatus(id, status);
      return sendSuccess(res, updated, 'Queue status updated');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
