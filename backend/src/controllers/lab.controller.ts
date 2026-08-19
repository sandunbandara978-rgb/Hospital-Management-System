import { Request, Response } from 'express';
import { LabRepository } from '../repositories/lab.repository';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';

export class LabController {
  static async getCategories(req: Request, res: Response) {
    try {
      const categories = await LabRepository.getCategories();
      return sendSuccess(res, categories, 'Lab categories retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getTestTypes(req: Request, res: Response) {
    try {
      const tests = await LabRepository.getTestTypes();
      return sendSuccess(res, tests, 'Lab test catalog retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getRequests(req: Request, res: Response) {
    try {
      const { status } = req.query;
      const requests = await LabRepository.getRequests(status as string);
      return sendSuccess(res, requests, 'Lab requests retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async createRequest(req: Request, res: Response) {
    try {
      const reqRes = await LabRepository.createRequest(req.body);
      await logAudit(req, 'CREATE_LAB_REQUEST', 'LABORATORY', reqRes.id, `Created lab request ${reqRes.request_number}`);
      return sendSuccess(res, reqRes, 'Lab request created successfully', 201);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async submitResult(req: Request, res: Response) {
    try {
      const verifierUserId = req.user?.userId!;
      const result = await LabRepository.submitResult({ ...req.body, verifierUserId });
      await logAudit(req, 'SUBMIT_LAB_RESULT', 'LABORATORY', result.id, 'Verified and submitted lab test result');
      return sendSuccess(res, result, 'Lab result submitted and verified');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
