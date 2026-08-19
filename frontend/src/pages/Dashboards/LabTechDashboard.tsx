import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { FlaskConical, CheckCircle2, Clock, ArrowRight, FileCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const LabTechDashboard: React.FC = () => {
  const [labRequests, setLabRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get('/laboratory/requests');
        if (res.data.success) setLabRequests(res.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) return <div className="p-8 text-center text-slate-500 text-sm">Loading LIS Station...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-teal-900 via-teal-800 to-cyan-900 p-6 rounded-3xl text-white shadow-xl flex justify-between items-center">
        <div>
          <span className="text-[10px] font-bold px-2.5 py-1 bg-teal-500/20 text-teal-300 rounded-full border border-teal-400/30 uppercase tracking-widest">
            LABORATORY INFORMATION SYSTEM (LIS)
          </span>
          <h1 className="text-2xl font-black mt-2">Laboratory Test Processing & Verification</h1>
          <p className="text-xs text-teal-100 mt-1">Sample collection tracking, test result entry & verified printable report generation</p>
        </div>

        <button
          onClick={() => navigate('/laboratory')}
          className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
        >
          <FlaskConical className="w-4 h-4" /> Open Full LIS Workbench
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Lab Requests" value={labRequests.length} subtitle="Today's Orders" icon={<Clock className="w-5 h-5" />} color="purple" />
        <StatCard title="Verified Reports" value={labRequests.filter((l) => l.status === 'COMPLETED').length} subtitle="Verified & Signed" icon={<FileCheck className="w-5 h-5" />} color="emerald" />
        <StatCard title="Abnormal Results" value={1} subtitle="Critical Values Flagged" icon={<FlaskConical className="w-5 h-5" />} color="rose" />
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold text-slate-800">Laboratory Requests Work Queue</h3>
          <button onClick={() => navigate('/laboratory')} className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1">
            View Workbench <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="space-y-3 text-xs">
          {labRequests.map((lab: any) => (
            <div key={lab.id} className="p-4 rounded-2xl bg-teal-50/40 border border-teal-100 flex items-center justify-between">
              <div>
                <span className="font-mono font-bold text-teal-800 text-sm">{lab.request_number}</span>
                <p className="text-slate-800 font-semibold mt-1">Patient: {lab.patient_name} ({lab.patient_number})</p>
                <p className="text-slate-500">Ordered by {lab.doctor_name} | Priority: {lab.priority}</p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={lab.status} />
                <button
                  onClick={() => navigate('/laboratory')}
                  className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl shadow-xs"
                >
                  Process Test
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
