import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { Receipt, DollarSign, PlusCircle, Printer, CreditCard } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { PrintableReport } from '../../components/PrintableReport';

export const BillingPage: React.FC = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);

  const [invoiceForm, setInvoiceForm] = useState({
    patientId: '',
    discountAmount: 0,
    items: [
      { serviceId: '', description: 'Specialist Consultation Fee', quantity: 1, unitPrice: 4500 },
    ],
  });

  const [paymentForm, setPaymentForm] = useState({
    amount: 10000,
    paymentMethod: 'CARD',
    referenceNumber: 'VISA-9912',
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [iRes, pRes, sRes] = await Promise.all([
        api.get('/billing/invoices'),
        api.get('/patients?limit=50'),
        api.get('/billing/services'),
      ]);
      if (iRes.data.success) setInvoices(iRes.data.data);
      if (pRes.data.success) setPatients(pRes.data.data);
      if (sRes.data.success) setServices(sRes.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/billing/invoices', invoiceForm);
      if (res.data.success) {
        setIsCreateModalOpen(false);
        fetchData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to generate invoice');
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;

    try {
      const payload = {
        invoiceId: selectedInvoice.id,
        amount: parseFloat(paymentForm.amount.toString()),
        paymentMethod: paymentForm.paymentMethod,
        referenceNumber: paymentForm.referenceNumber,
      };

      const res = await api.post('/billing/payments', payload);
      if (res.data.success) {
        setIsPaymentModalOpen(false);
        fetchData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to record payment');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Billing, Cashier & Invoicing Management</h1>
          <p className="text-xs text-slate-500">Multi-service invoice generation, partial & full payment receipts & financial audit</p>
        </div>
        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm"
        >
          <PlusCircle className="w-4 h-4" /> Generate New Invoice
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b text-slate-500 font-bold uppercase">
            <tr>
              <th className="p-4">Invoice No</th>
              <th className="p-4">Patient</th>
              <th className="p-4">Total Amount</th>
              <th className="p-4">Paid Amount</th>
              <th className="p-4">Due Balance</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {isLoading ? (
              <tr><td colSpan={7} className="p-8 text-center text-slate-400">Loading invoices...</td></tr>
            ) : invoices.length === 0 ? (
              <tr><td colSpan={7} className="p-8 text-center text-slate-400">No invoices.</td></tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="p-4 font-mono font-bold text-emerald-700">{inv.invoice_number}</td>
                  <td className="p-4 font-semibold text-slate-900">{inv.patient_name} ({inv.patient_number})</td>
                  <td className="p-4 font-mono font-bold text-slate-900">LKR {parseFloat(inv.net_amount).toLocaleString()}</td>
                  <td className="p-4 font-mono text-emerald-700">LKR {parseFloat(inv.paid_amount).toLocaleString()}</td>
                  <td className="p-4 font-mono text-rose-600">LKR {parseFloat(inv.due_amount).toLocaleString()}</td>
                  <td className="p-4"><StatusBadge status={inv.status} /></td>
                  <td className="p-4 text-right space-x-2">
                    {inv.due_amount > 0 && (
                      <button
                        onClick={() => {
                          setSelectedInvoice(inv);
                          setPaymentForm({ ...paymentForm, amount: inv.due_amount });
                          setIsPaymentModalOpen(true);
                        }}
                        className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold rounded-lg border border-emerald-200 transition-colors"
                      >
                        Record Payment
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setSelectedInvoice(inv);
                        setIsReceiptModalOpen(true);
                      }}
                      className="px-3 py-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold rounded-lg border border-sky-200 transition-colors"
                    >
                      Print Receipt
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Generate Invoice Modal */}
      <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Generate Patient Hospital Invoice">
        <form onSubmit={handleCreateInvoice} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Select Patient</label>
            <select
              required
              value={invoiceForm.patientId}
              onChange={(e) => setInvoiceForm({ ...invoiceForm, patientId: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-semibold"
            >
              <option value="">-- Choose Patient --</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.full_name} ({p.patient_number})</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-700 uppercase">Line Item</label>
            <div className="p-3 bg-slate-50 rounded-xl border grid grid-cols-3 gap-2 text-xs">
              <input
                type="text"
                placeholder="Description"
                value={invoiceForm.items[0].description}
                onChange={(e) => {
                  const items = [...invoiceForm.items];
                  items[0].description = e.target.value;
                  setInvoiceForm({ ...invoiceForm, items });
                }}
                className="col-span-2 p-2 bg-white border rounded-lg font-medium"
              />
              <input
                type="number"
                placeholder="Price"
                value={invoiceForm.items[0].unitPrice}
                onChange={(e) => {
                  const items = [...invoiceForm.items];
                  items[0].unitPrice = parseFloat(e.target.value) || 0;
                  setInvoiceForm({ ...invoiceForm, items });
                }}
                className="p-2 bg-white border rounded-lg font-bold font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md">Generate Invoice</button>
          </div>
        </form>
      </Modal>

      {/* Record Payment Modal */}
      <Modal isOpen={isPaymentModalOpen} onClose={() => setIsPaymentModalOpen(false)} title="Record Payment Receipt">
        <form onSubmit={handleRecordPayment} className="space-y-4">
          <div className="p-3 bg-slate-50 rounded-xl text-xs">
            <p><span className="text-slate-400">Invoice No:</span> <span className="font-bold font-mono">{selectedInvoice?.invoice_number}</span></p>
            <p><span className="text-slate-400">Outstanding Due:</span> <span className="font-bold text-rose-600 font-mono">LKR {selectedInvoice?.due_amount}</span></p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Payment Amount (LKR)</label>
              <input
                type="number"
                required
                value={paymentForm.amount}
                onChange={(e) => setPaymentForm({ ...paymentForm, amount: parseFloat(e.target.value) || 0 })}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold font-mono text-emerald-700"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Payment Method</label>
              <select
                value={paymentForm.paymentMethod}
                onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold"
              >
                <option value="CASH">CASH</option>
                <option value="CARD">CARD (Visa/Mastercard)</option>
                <option value="BANK_TRANSFER">BANK TRANSFER</option>
                <option value="ONLINE">ONLINE PAYMENT</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsPaymentModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md">Post Payment & Receipt</button>
          </div>
        </form>
      </Modal>

      {/* Printable Receipt Modal */}
      <Modal isOpen={isReceiptModalOpen} onClose={() => setIsReceiptModalOpen(false)} title="Official Hospital Payment Receipt" maxWidth="4xl">
        {selectedInvoice && (
          <PrintableReport title={`HOSPITAL INVOICE RECEIPT: ${selectedInvoice.invoice_number}`}>
            <div className="space-y-6 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div><span className="text-slate-400">Patient:</span> <p className="font-bold text-slate-900">{selectedInvoice.patient_name} ({selectedInvoice.patient_number})</p></div>
                <div><span className="text-slate-400">Status:</span> <StatusBadge status={selectedInvoice.status} /></div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b font-bold uppercase">
                    <tr>
                      <th className="p-3">Service Description</th>
                      <th className="p-3">Qty</th>
                      <th className="p-3 text-right">Unit Price</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y font-medium">
                    {selectedInvoice.items?.map((item: any, idx: number) => (
                      <tr key={idx}>
                        <td className="p-3 font-bold">{item.description}</td>
                        <td className="p-3 font-mono">{item.quantity}</td>
                        <td className="p-3 text-right font-mono">LKR {parseFloat(item.unit_price).toFixed(2)}</td>
                        <td className="p-3 text-right font-mono font-bold">LKR {parseFloat(item.total_price).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="text-right space-y-1 text-xs">
                <p><span className="text-slate-500">Net Amount:</span> <span className="font-mono font-bold text-slate-900">LKR {parseFloat(selectedInvoice.net_amount).toLocaleString()}</span></p>
                <p><span className="text-slate-500">Paid Amount:</span> <span className="font-mono font-bold text-emerald-700">LKR {parseFloat(selectedInvoice.paid_amount).toLocaleString()}</span></p>
                <p><span className="text-slate-500">Balance Due:</span> <span className="font-mono font-bold text-rose-600">LKR {parseFloat(selectedInvoice.due_amount).toLocaleString()}</span></p>
              </div>
            </div>
          </PrintableReport>
        )}
      </Modal>
    </div>
  );
};
