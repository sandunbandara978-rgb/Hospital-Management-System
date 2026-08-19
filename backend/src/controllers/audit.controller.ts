import { Request, Response } from 'express';
import { AuditRepository } from '../repositories/audit.repository';
import { sendSuccess, sendError } from '../utils/response';

export class AuditController {
  static async getAll(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string, 10) || 1;
      const limit = parseInt(req.query.limit as string, 10) || 20;
      const moduleFilter = req.query.module as string;

      const result = await AuditRepository.getAll(page, limit, moduleFilter);
      return sendSuccess(res, result.logs, 'Audit logs retrieved', 200, {
        total: result.total,
        page: result.page,
        limit: result.limit,
        pages: result.pages,
      });
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
