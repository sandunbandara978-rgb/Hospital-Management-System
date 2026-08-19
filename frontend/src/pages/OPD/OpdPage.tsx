import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { Clock, Ticket, UserCheck, Play, CheckCircle } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';

export const OpdPage: React.FC = () => {
  const [queue, setQueue] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchQueue = async () => {
    try {
      const res = await api.get('/opd/queue');
      if (res.data.success) {
        setQueue(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await api.patch(`/opd/queue/${id}/status`, { status });
      fetchQueue();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">OPD Live Queue & Token Desk</h1>
          <p className="text-xs text-slate-500">Live token calling, walk-in registration queue & consultation priority</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Waiting Queue List */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Live Waiting Queue ({queue.length} Patients)</h3>
            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Auto Refreshing (10s)
            </span>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {isLoading ? (
              <p className="p-6 text-center text-slate-400">Loading live queue...</p>
            ) : queue.length === 0 ? (
              <p className="p-6 text-center text-slate-400">Queue is currently empty.</p>
            ) : (
              queue.map((q) => (
                <div key={q.id} className="p-4 flex items-center justify-between hover:bg-slate-50/60 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white font-black text-lg flex items-center justify-center shadow-md shadow-sky-600/20">
                      #{q.token_number}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{q.patient_name}</h4>
                      <p className="text-xs text-slate-500">ID: {q.patient_number} | Doctor: {q.doctor_name}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <StatusBadge status={q.status} />
                    {q.status === 'WAITING' && (
                      <button
                        onClick={() => handleStatusChange(q.id, 'IN_CONSULTATION')}
                        className="flex items-center gap-1 px-3 py-1.5 bg-sky-600 text-white font-bold rounded-xl shadow-xs text-xs"
                      >
                        <Play className="w-3.5 h-3.5" /> Call In
                      </button>
                    )}
                    {q.status === 'IN_CONSULTATION' && (
                      <button
                        onClick={() => handleStatusChange(q.id, 'COMPLETED')}
                        className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white font-bold rounded-xl shadow-xs text-xs"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Complete
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Live Token Monitor Card */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 p-6 rounded-3xl text-white shadow-xl flex flex-col justify-between">
          <div>
            <span className="text-[10px] font-bold px-2.5 py-1 bg-sky-500/20 text-sky-300 rounded-full border border-sky-400/30 uppercase tracking-widest">
              OPD Token Display Screen
            </span>
            <h3 className="text-lg font-extrabold mt-3">CURRENTLY SERVING</h3>
            {queue.find((q) => q.status === 'IN_CONSULTATION') ? (
              <div className="mt-6 text-center">
                <div className="text-6xl font-black text-emerald-400 tracking-tight">
                  #{queue.find((q) => q.status === 'IN_CONSULTATION')?.token_number}
                </div>
                <p className="text-sm font-bold text-white mt-2">
                  {queue.find((q) => q.status === 'IN_CONSULTATION')?.patient_name}
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  Doctor: {queue.find((q) => q.status === 'IN_CONSULTATION')?.doctor_name}
                </p>
              </div>
            ) : (
              <div className="mt-8 text-center text-slate-400 text-sm font-semibold">
                No patient in consultation desk.
              </div>
            )}
          </div>

          <div className="mt-8 pt-4 border-t border-white/10 text-center text-xs text-slate-400">
            Nawaloka OPD High-Priority Queue Active
          </div>
        </div>
      </div>
    </div>
  );
};
