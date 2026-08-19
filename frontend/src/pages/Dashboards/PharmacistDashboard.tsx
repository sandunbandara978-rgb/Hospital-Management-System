import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { Pill, AlertTriangle, CheckCircle2, Clock, ArrowRight, Package } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const PharmacistDashboard: React.FC = () => {
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any>({ lowStock: [], expiring: [] });
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [rxRes, aRes] = await Promise.all([
          api.get('/pharmacy/prescriptions'),
          api.get('/pharmacy/alerts'),
        ]);
        if (rxRes.data.success) setPrescriptions(rxRes.data.data);
        if (aRes.data.success) setAlerts(aRes.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDispense = async (id: string) => {
    try {
      await api.post(`/pharmacy/prescriptions/${id}/dispense`);
      setPrescriptions((prev) => prev.map((rx) => (rx.id === id ? { ...rx, status: 'DISPENSED' } : rx)));
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading) return <div className="p-8 text-center text-slate-500 text-sm">Loading Pharmacy Desk...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 p-6 rounded-3xl text-white shadow-xl flex justify-between items-center">
        <div>
          <span className="text-[10px] font-bold px-2.5 py-1 bg-emerald-500/20 text-emerald-300 rounded-full border border-emerald-400/30 uppercase tracking-widest">
            PHARMACY DISPENSING WORKBENCH
          </span>
          <h1 className="text-2xl font-black mt-2">Prescription Dispensing & Medicine Stock</h1>
          <p className="text-xs text-emerald-100 mt-1">Dispense medical orders, track batch expirations & monitor low stock inventory</p>
        </div>

        <button
          onClick={() => navigate('/pharmacy')}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
        >
          <Pill className="w-4 h-4" /> Open Full Pharmacy Desk
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Pending Prescriptions" value={prescriptions.filter((rx) => rx.status === 'PENDING').length} subtitle="Awaiting Dispensing" icon={<Clock className="w-5 h-5" />} color="amber" />
        <StatCard title="Low Stock Warnings" value={alerts.lowStock.length} subtitle="Below Minimum Reorder" icon={<AlertTriangle className="w-5 h-5" />} color="rose" />
        <StatCard title="Near Expiry Batches" value={alerts.expiring.length} subtitle="Expiring within 60 days" icon={<Package className="w-5 h-5" />} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Prescriptions Queue */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800">Pending Prescriptions Queue</h3>
            <button onClick={() => navigate('/pharmacy')} className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {prescriptions.map((rx: any) => (
              <div key={rx.id} className="p-4 rounded-2xl bg-emerald-50/40 border border-emerald-100 flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-emerald-800 text-sm">{rx.prescription_number}</span>
                  <p className="text-slate-800 font-semibold mt-1">Patient: {rx.patient_name} ({rx.patient_number})</p>
                  <p className="text-slate-500">Prescribed by {rx.doctor_name}</p>
                </div>
                {rx.status === 'PENDING' ? (
                  <button
                    onClick={() => handleDispense(rx.id)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-xs"
                  >
                    Dispense Now
                  </button>
                ) : (
                  <StatusBadge status={rx.status} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600" /> Low Stock Inventory Alerts
          </h3>
          <div className="space-y-2 text-xs">
            {alerts.lowStock.map((m: any) => (
              <div key={m.id} className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex justify-between items-center">
                <div>
                  <p className="font-bold text-slate-900">{m.name} ({m.code})</p>
                  <p className="text-rose-700 font-semibold mt-0.5">Current Stock: {m.current_stock} units (Min: {m.min_stock_level})</p>
                </div>
                <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px]">REORDER REQUIRED</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
