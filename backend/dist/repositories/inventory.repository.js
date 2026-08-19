"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryRepository = void 0;
const db_1 = require("../config/db");
class InventoryRepository {
    static async getAll() {
        const res = await (0, db_1.query)(`SELECT ii.*, s.name as supplier_name
       FROM inventory_items ii
       LEFT JOIN suppliers s ON ii.supplier_id = s.id
       ORDER BY ii.name ASC`);
        return res.rows;
    }
    static async getSuppliers() {
        const res = await (0, db_1.query)(`SELECT * FROM suppliers ORDER BY name ASC`);
        return res.rows;
    }
    static async getTransactions() {
        const res = await (0, db_1.query)(`SELECT it.*, ii.name as item_name, m.name as medicine_name, u.full_name as performed_by
       FROM inventory_transactions it
       LEFT JOIN inventory_items ii ON it.item_id = ii.id
       LEFT JOIN medicines m ON it.medicine_id = m.id
       JOIN users u ON it.performed_by_id = u.id
       ORDER BY it.created_at DESC`);
        return res.rows;
    }
    static async addTransaction(data) {
        const res = await (0, db_1.query)(`INSERT INTO inventory_transactions (item_id, medicine_id, transaction_type, quantity, reason, performed_by_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`, [
            data.itemId || null,
            data.medicineId || null,
            data.transactionType,
            data.quantity,
            data.reason || null,
            data.performedByUserId,
        ]);
        // Adjust item stock quantity
        if (data.itemId) {
            const qtyChange = data.transactionType === 'STOCK_IN' ? data.quantity : -data.quantity;
            await (0, db_1.query)(`UPDATE inventory_items SET quantity = quantity + $1 WHERE id = $2`, [qtyChange, data.itemId]);
        }
        return res.rows[0];
    }
}
exports.InventoryRepository = InventoryRepository;
