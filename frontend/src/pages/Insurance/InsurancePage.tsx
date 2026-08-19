import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { ShieldCheck, Check, X, Clock } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';

export const InsurancePage: React.FC = () => {
  const [claims, setClaims] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchClaims = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/insurance/claims');
      if (res.data.success) setClaims(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClaims();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await api.patch(`/insurance/claims/${id}/status`, { status });
      fetchClaims();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Insurance Claims & Provider Settlement</h1>
          <p className="text-xs text-slate-500">Third-party healthcare insurance claim submission, review, approval & settlement</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b text-slate-500 font-bold uppercase">
            <tr>
              <th className="p-4">Claim No</th>
              <th className="p-4">Patient</th>
              <th className="p-4">Insurance Provider & Policy</th>
              <th className="p-4">Claim Amount</th>
              <th className="p-4">Approved Amount</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {isLoading ? (
              <tr><td colSpan={7} className="p-8 text-center text-slate-400">Loading insurance claims...</td></tr>
            ) : claims.length === 0 ? (
              <tr><td colSpan={7} className="p-8 text-center text-slate-400">No insurance claims submitted.</td></tr>
            ) : (
              claims.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="p-4 font-mono font-bold text-sky-700">{c.claim_number}</td>
                  <td className="p-4 font-semibold text-slate-900">{c.patient_name} ({c.patient_number})</td>
                  <td className="p-4">{c.provider_name} (<span className="font-mono text-slate-500">{c.policy_number}</span>)</td>
                  <td className="p-4 font-mono font-bold">LKR {parseFloat(c.claim_amount).toLocaleString()}</td>
                  <td className="p-4 font-mono font-bold text-emerald-700">LKR {parseFloat(c.approved_amount || 0).toLocaleString()}</td>
                  <td className="p-4"><StatusBadge status={c.status} /></td>
                  <td className="p-4 text-right space-x-2">
                    {c.status === 'SUBMITTED' && (
                      <button
                        onClick={() => handleUpdateStatus(c.id, 'APPROVED')}
                        className="px-2.5 py-1 bg-emerald-600 text-white font-bold rounded text-xs shadow-xs"
                      >
                        Approve Claim
                      </button>
                    )}
                    {c.status === 'APPROVED' && (
                      <button
                        onClick={() => handleUpdateStatus(c.id, 'SETTLED')}
                        className="px-2.5 py-1 bg-sky-600 text-white font-bold rounded text-xs shadow-xs"
                      >
                        Settle Payment
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
