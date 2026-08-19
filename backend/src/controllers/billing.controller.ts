import { Request, Response } from 'express';
import { BillingRepository } from '../repositories/billing.repository';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';

export class BillingController {
  static async getServices(req: Request, res: Response) {
    try {
      const services = await BillingRepository.getServices();
      return sendSuccess(res, services, 'Services catalog retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getInvoices(req: Request, res: Response) {
    try {
      const { patientId, status } = req.query;
      const invoices = await BillingRepository.getInvoices(patientId as string, status as string);
      return sendSuccess(res, invoices, 'Invoices retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const invoice = await BillingRepository.getInvoiceById(id);
      if (!invoice) return sendError(res, 'Invoice not found', 404);
      return sendSuccess(res, invoice, 'Invoice details retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async createInvoice(req: Request, res: Response) {
    try {
      const invoice = await BillingRepository.createInvoice(req.body);
      await logAudit(req, 'CREATE_INVOICE', 'BILLING', invoice.id, `Generated invoice ${invoice.invoice_number} for net ${invoice.net_amount}`);
      return sendSuccess(res, invoice, 'Invoice generated successfully', 201);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async recordPayment(req: Request, res: Response) {
    try {
      const receivedByUserId = req.user?.userId!;
      const payment = await BillingRepository.recordPayment({ ...req.body, receivedByUserId });
      await logAudit(req, 'RECORD_PAYMENT', 'BILLING', payment.id, `Recorded payment ${payment.payment_number} of amount ${payment.amount}`);
      return sendSuccess(res, payment, 'Payment recorded successfully');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
