import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { Pill, AlertTriangle, CheckCircle, Package } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';

export const PharmacyPage: React.FC = () => {
  const [medicines, setMedicines] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any>({ lowStock: [], expiring: [] });
  const [activeTab, setActiveTab] = useState<'inventory' | 'prescriptions' | 'alerts'>('prescriptions');
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [mRes, pRes, aRes] = await Promise.all([
        api.get('/pharmacy/medicines'),
        api.get('/pharmacy/prescriptions'),
        api.get('/pharmacy/alerts'),
      ]);
      if (mRes.data.success) setMedicines(mRes.data.data);
      if (pRes.data.success) setPrescriptions(pRes.data.data);
      if (aRes.data.success) setAlerts(aRes.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDispense = async (prescriptionId: string) => {
    try {
      const res = await api.post(`/pharmacy/prescriptions/${prescriptionId}/dispense`);
      if (res.data.success) {
        alert('Medicines dispensed successfully and inventory stock updated');
        fetchData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to dispense prescription');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Pharmacy & Drug Inventory Management</h1>
          <p className="text-xs text-slate-500">Medicine catalog, automated expiry detection, stock alerts & prescription dispensing</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 p-1 bg-slate-200/60 rounded-2xl border border-slate-200 text-xs w-fit">
        <button
          onClick={() => setActiveTab('prescriptions')}
          className={`px-4 py-2 rounded-xl font-bold transition-all ${
            activeTab === 'prescriptions' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          Prescription Dispensing Desk ({prescriptions.filter((p) => p.status === 'PENDING').length} Pending)
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-4 py-2 rounded-xl font-bold transition-all ${
            activeTab === 'inventory' ? 'bg-white text-sky-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          Medicine Stock Catalog ({medicines.length})
        </button>
        <button
          onClick={() => setActiveTab('alerts')}
          className={`px-4 py-2 rounded-xl font-bold transition-all ${
            activeTab === 'alerts' ? 'bg-white text-rose-700 shadow-xs' : 'text-slate-600'
          }`}
        >
          Low Stock & Expiry Alerts ({alerts.lowStock.length + alerts.expiring.length})
        </button>
      </div>

      {activeTab === 'prescriptions' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b text-slate-500 font-bold uppercase">
              <tr>
                <th className="p-4">Rx Number</th>
                <th className="p-4">Patient</th>
                <th className="p-4">Prescribing Doctor</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-400">Loading prescriptions...</td></tr>
              ) : prescriptions.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-400">No prescriptions.</td></tr>
              ) : (
                prescriptions.map((rx) => (
                  <React.Fragment key={rx.id}>
                    <tr className="hover:bg-slate-50/60 transition-colors">
                      <td className="p-4 font-mono font-bold text-amber-700">{rx.prescription_number}</td>
                      <td className="p-4 font-semibold text-slate-900">{rx.patient_name} ({rx.patient_number})</td>
                      <td className="p-4">{rx.doctor_name}</td>
                      <td className="p-4"><StatusBadge status={rx.status} /></td>
                      <td className="p-4 text-right">
                        {rx.status === 'PENDING' && (
                          <button
                            onClick={() => handleDispense(rx.id)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs transition-colors"
                          >
                            Dispense Medicines
                          </button>
                        )}
                      </td>
                    </tr>
                    {rx.items && (
                      <tr className="bg-slate-50/50">
                        <td colSpan={5} className="p-4 pl-12">
                          <div className="space-y-1 text-xs">
                            {rx.items.map((item: any) => (
                              <div key={item.item_id} className="flex justify-between items-center p-2 rounded-lg bg-white border border-slate-200">
                                <span className="font-bold text-slate-800">{item.medicine_name} ({item.dosage})</span>
                                <span className="font-mono text-slate-600">Freq: {item.frequency} | Qty: {item.quantity}</span>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'inventory' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b text-slate-500 font-bold uppercase">
              <tr>
                <th className="p-4">Code</th>
                <th className="p-4">Medicine Name</th>
                <th className="p-4">Generic Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Unit Price</th>
                <th className="p-4">Total Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {medicines.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/60">
                  <td className="p-4 font-mono font-bold text-slate-700">{m.code}</td>
                  <td className="p-4 font-bold text-slate-900">{m.name}</td>
                  <td className="p-4">{m.generic_name}</td>
                  <td className="p-4"><span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">{m.category}</span></td>
                  <td className="p-4 font-mono font-bold text-emerald-700">LKR {parseFloat(m.unit_price).toFixed(2)}</td>
                  <td className="p-4 font-mono font-bold">{m.total_stock} Units</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-rose-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Low Stock Medicines Threshold
            </h3>
            <div className="divide-y divide-slate-100 text-xs">
              {alerts.lowStock.map((l: any) => (
                <div key={l.id} className="py-2.5 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-800">{l.name} ({l.code})</p>
                    <p className="text-slate-400">Min Threshold: {l.min_stock_level}</p>
                  </div>
                  <span className="font-mono font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded border border-rose-200">
                    Stock: {l.current_stock}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-amber-700 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Near Expiry Medicine Batches (&lt; 60 Days)
            </h3>
            <div className="divide-y divide-slate-100 text-xs">
              {alerts.expiring.map((exp: any) => (
                <div key={exp.batch_id} className="py-2.5 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-800">{exp.medicine_name} (Batch #{exp.batch_number})</p>
                    <p className="text-slate-400">Qty: {exp.quantity} units</p>
                  </div>
                  <span className="font-mono font-bold text-amber-700 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                    Expires: {new Date(exp.expiry_date).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
