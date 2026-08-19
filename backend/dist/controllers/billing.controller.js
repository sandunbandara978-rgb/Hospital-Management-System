"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BillingController = void 0;
const billing_repository_1 = require("../repositories/billing.repository");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
class BillingController {
    static async getServices(req, res) {
        try {
            const services = await billing_repository_1.BillingRepository.getServices();
            return (0, response_1.sendSuccess)(res, services, 'Services catalog retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getInvoices(req, res) {
        try {
            const { patientId, status } = req.query;
            const invoices = await billing_repository_1.BillingRepository.getInvoices(patientId, status);
            return (0, response_1.sendSuccess)(res, invoices, 'Invoices retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getById(req, res) {
        try {
            const { id } = req.params;
            const invoice = await billing_repository_1.BillingRepository.getInvoiceById(id);
            if (!invoice)
                return (0, response_1.sendError)(res, 'Invoice not found', 404);
            return (0, response_1.sendSuccess)(res, invoice, 'Invoice details retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async createInvoice(req, res) {
        try {
            const invoice = await billing_repository_1.BillingRepository.createInvoice(req.body);
            await (0, audit_middleware_1.logAudit)(req, 'CREATE_INVOICE', 'BILLING', invoice.id, `Generated invoice ${invoice.invoice_number} for net ${invoice.net_amount}`);
            return (0, response_1.sendSuccess)(res, invoice, 'Invoice generated successfully', 201);
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async recordPayment(req, res) {
        try {
            const receivedByUserId = req.user?.userId;
            const payment = await billing_repository_1.BillingRepository.recordPayment({ ...req.body, receivedByUserId });
            await (0, audit_middleware_1.logAudit)(req, 'RECORD_PAYMENT', 'BILLING', payment.id, `Recorded payment ${payment.payment_number} of amount ${payment.amount}`);
            return (0, response_1.sendSuccess)(res, payment, 'Payment recorded successfully');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.BillingController = BillingController;
