import { Request, Response } from 'express';
import { InventoryRepository } from '../repositories/inventory.repository';
import { sendSuccess, sendError } from '../utils/response';
import { logAudit } from '../middleware/audit.middleware';

export class InventoryController {
  static async getAll(req: Request, res: Response) {
    try {
      const items = await InventoryRepository.getAll();
      return sendSuccess(res, items, 'Inventory items retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getSuppliers(req: Request, res: Response) {
    try {
      const suppliers = await InventoryRepository.getSuppliers();
      return sendSuccess(res, suppliers, 'Suppliers list retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async getTransactions(req: Request, res: Response) {
    try {
      const txs = await InventoryRepository.getTransactions();
      return sendSuccess(res, txs, 'Inventory transactions retrieved');
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }

  static async addTransaction(req: Request, res: Response) {
    try {
      const performedByUserId = req.user?.userId!;
      const tx = await InventoryRepository.addTransaction({ ...req.body, performedByUserId });
      await logAudit(req, 'INVENTORY_STOCK_MOVEMENT', 'INVENTORY', tx.id, `Recorded ${tx.transaction_type} of quantity ${tx.quantity}`);
      return sendSuccess(res, tx, 'Stock transaction recorded', 201);
    } catch (error: any) {
      return sendError(res, error.message, 500);
    }
  }
}
