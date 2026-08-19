import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { Boxes, PlusCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Modal } from '../../components/Modal';

export const InventoryPage: React.FC = () => {
  const [items, setItems] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [txForm, setTxForm] = useState({
    itemId: '',
    transactionType: 'STOCK_IN',
    quantity: 10,
    reason: 'Purchase order receiving',
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [iRes, tRes] = await Promise.all([
        api.get('/inventory/items'),
        api.get('/inventory/transactions'),
      ]);
      if (iRes.data.success) setItems(iRes.data.data);
      if (tRes.data.success) setTransactions(tRes.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddTx = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/inventory/transactions', txForm);
      if (res.data.success) {
        setIsModalOpen(false);
        fetchData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to record stock movement');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Hospital Equipment & Supplies Inventory</h1>
          <p className="text-xs text-slate-500">Track medical consumables, surgical gear, equipment & stock movements</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-sm"
        >
          <PlusCircle className="w-4 h-4" /> Record Stock Movement
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 font-bold text-xs text-slate-700 uppercase">
            Supplies & Equipment Stock Catalog
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/50 border-b text-slate-500 font-bold uppercase">
              <tr>
                <th className="p-4">Item Code</th>
                <th className="p-4">Item Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Stock Quantity</th>
                <th className="p-4">Supplier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {items.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/60">
                  <td className="p-4 font-mono font-bold text-sky-700">{item.item_code}</td>
                  <td className="p-4 font-bold text-slate-900">{item.name}</td>
                  <td className="p-4"><span className="px-2 py-0.5 rounded bg-slate-100 font-semibold">{item.category}</span></td>
                  <td className="p-4 font-mono font-bold">{item.quantity} {item.unit}</td>
                  <td className="p-4 text-slate-500">{item.supplier_name || 'Direct'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Audit Movements */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800">Recent Stock Movements Log</h3>
          <div className="space-y-3 text-xs">
            {transactions.slice(0, 10).map((tx) => (
              <div key={tx.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">{tx.item_name || tx.medicine_name}</p>
                  <p className="text-[10px] text-slate-400">{new Date(tx.created_at).toLocaleString()} by {tx.performed_by}</p>
                </div>
                <div className={`flex items-center gap-1 font-mono font-bold ${tx.transaction_type === 'STOCK_IN' ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {tx.transaction_type === 'STOCK_IN' ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                  {tx.quantity}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stock Transaction Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Record Stock Movement">
        <form onSubmit={handleAddTx} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Select Item</label>
            <select
              required
              value={txForm.itemId}
              onChange={(e) => setTxForm({ ...txForm, itemId: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-semibold"
            >
              <option value="">-- Choose Inventory Item --</option>
              {items.map((i) => (
                <option key={i.id} value={i.id}>{i.name} ({i.item_code})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Movement Type</label>
              <select
                value={txForm.transactionType}
                onChange={(e) => setTxForm({ ...txForm, transactionType: e.target.value as any })}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
              >
                <option value="STOCK_IN">STOCK_IN (Receiving)</option>
                <option value="STOCK_OUT">STOCK_OUT (Issued to Ward/OR)</option>
                <option value="ADJUSTMENT">ADJUSTMENT (Audit Correction)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Quantity</label>
              <input
                type="number"
                required
                min={1}
                value={txForm.quantity}
                onChange={(e) => setTxForm({ ...txForm, quantity: parseInt(e.target.value, 10) || 1 })}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-sky-600 text-white font-bold text-xs rounded-xl shadow-md">Post Transaction</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
