import { Request, Response } from 'express';
import { InsuranceRepository } from '../repositories/insurance.repository';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';

export class InsuranceController {
  static async getClaims(req: Request, res: Response) {
    try {
      const { status } = req.query;
      const claims = await InsuranceRepository.getClaims(status as string);
      return sendSuccess(res, claims, 'Insurance claims retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async submitClaim(req: Request, res: Response) {
    try {
      const claim = await InsuranceRepository.submitClaim(req.body);
      await logAudit(req, 'SUBMIT_INSURANCE_CLAIM', 'INSURANCE', claim.id, `Submitted claim ${claim.claim_number}`);
      return sendSuccess(res, claim, 'Insurance claim submitted successfully', 201);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async updateStatus(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status, approvedAmount, remarks } = req.body;
      const claim = await InsuranceRepository.updateClaimStatus(id, status, approvedAmount, remarks);
      await logAudit(req, 'UPDATE_CLAIM_STATUS', 'INSURANCE', id, `Updated claim status to ${status}`);
      return sendSuccess(res, claim, 'Insurance claim status updated');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
