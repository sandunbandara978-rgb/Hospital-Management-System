"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryController = void 0;
const inventory_repository_1 = require("../repositories/inventory.repository");
const response_1 = require("../utils/response");
const audit_middleware_1 = require("../middleware/audit.middleware");
class InventoryController {
    static async getAll(req, res) {
        try {
            const items = await inventory_repository_1.InventoryRepository.getAll();
            return (0, response_1.sendSuccess)(res, items, 'Inventory items retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getSuppliers(req, res) {
        try {
            const suppliers = await inventory_repository_1.InventoryRepository.getSuppliers();
            return (0, response_1.sendSuccess)(res, suppliers, 'Suppliers list retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async getTransactions(req, res) {
        try {
            const txs = await inventory_repository_1.InventoryRepository.getTransactions();
            return (0, response_1.sendSuccess)(res, txs, 'Inventory transactions retrieved');
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
    static async addTransaction(req, res) {
        try {
            const performedByUserId = req.user?.userId;
            const tx = await inventory_repository_1.InventoryRepository.addTransaction({ ...req.body, performedByUserId });
            await (0, audit_middleware_1.logAudit)(req, 'INVENTORY_STOCK_MOVEMENT', 'INVENTORY', tx.id, `Recorded ${tx.transaction_type} of quantity ${tx.quantity}`);
            return (0, response_1.sendSuccess)(res, tx, 'Stock transaction recorded', 201);
        }
        catch (error) {
            return (0, response_1.sendError)(res, error.message, 500);
        }
    }
}
exports.InventoryController = InventoryController;
