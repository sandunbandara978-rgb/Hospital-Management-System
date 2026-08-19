import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { Receipt, DollarSign, AlertTriangle, ShieldCheck, ArrowRight, PlusCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AccountantDashboard: React.FC = () => {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [iRes, cRes] = await Promise.all([
          api.get('/billing/invoices'),
          api.get('/insurance/claims'),
        ]);
        if (iRes.data.success) setInvoices(iRes.data.data);
        if (cRes.data.success) setClaims(cRes.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) return <div className="p-8 text-center text-slate-500 text-sm">Loading Financial Center...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-900 p-6 rounded-3xl text-white shadow-xl flex justify-between items-center">
        <div>
          <span className="text-[10px] font-bold px-2.5 py-1 bg-blue-500/20 text-blue-300 rounded-full border border-blue-400/30 uppercase tracking-widest">
            FINANCIAL & CASHIER DESK
          </span>
          <h1 className="text-2xl font-black mt-2">Hospital Billing, Cashier & Insurance Claims</h1>
          <p className="text-xs text-blue-100 mt-1">Multi-service billing invoices, cashier payment collection & insurance settlement</p>
        </div>

        <button
          onClick={() => navigate('/billing')}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
        >
          <Receipt className="w-4 h-4" /> Open Billing Desk
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Invoices Issued" value={invoices.length} subtitle="Hospital Billing" icon={<Receipt className="w-5 h-5" />} color="blue" />
        <StatCard title="Outstanding Balance" value="LKR 48,000" subtitle="Due Payments" icon={<AlertTriangle className="w-5 h-5" />} color="rose" />
        <StatCard title="Insurance Claims" value={claims.length} subtitle="Submitted Claims" icon={<ShieldCheck className="w-5 h-5" />} color="emerald" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Invoices List */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800">Hospital Invoices Queue</h3>
            <button onClick={() => navigate('/billing')} className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View Billing Desk <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {invoices.map((inv: any) => (
              <div key={inv.id} className="p-4 rounded-2xl bg-blue-50/40 border border-blue-100 flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-blue-800 text-sm">{inv.invoice_number}</span>
                  <p className="text-slate-800 font-semibold mt-1">Patient: {inv.patient_name} ({inv.patient_number})</p>
                  <p className="text-slate-600">Amount: <span className="font-bold text-emerald-700">LKR {parseFloat(inv.net_amount).toLocaleString()}</span></p>
                </div>
                <StatusBadge status={inv.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Insurance Claims */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800">Active Insurance Claims</h3>
            <button onClick={() => navigate('/insurance')} className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
              View Claims <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {claims.map((clm: any) => (
              <div key={clm.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-slate-900">{clm.claim_number}</span>
                  <p className="text-slate-800 font-semibold mt-0.5">{clm.provider_name} (Policy: {clm.policy_number})</p>
                  <p className="text-slate-600">Claim Amount: LKR {parseFloat(clm.claim_amount).toLocaleString()}</p>
                </div>
                <StatusBadge status={clm.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
