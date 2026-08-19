import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { HeartPulse, BedDouble, Siren, Activity, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { VisualBedGrid } from '../../components/VisualBedGrid';

export const NurseDashboard: React.FC = () => {
  const [wards, setWards] = useState<any[]>([]);
  const [emergencyCases, setEmergencyCases] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [wRes, eRes] = await Promise.all([
          api.get('/wards/hierarchy'),
          api.get('/emergency'),
        ]);
        if (wRes.data.success) setWards(wRes.data.data);
        if (eRes.data.success) setEmergencyCases(eRes.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) return <div className="p-8 text-center text-slate-500 text-sm">Loading Nursing Station...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-rose-900 via-rose-800 to-pink-900 p-6 rounded-3xl text-white shadow-xl flex justify-between items-center">
        <div>
          <span className="text-[10px] font-bold px-2.5 py-1 bg-rose-500/20 text-rose-300 rounded-full border border-rose-400/30 uppercase tracking-widest">
            NURSING STATION & WARD MANAGEMENT
          </span>
          <h1 className="text-2xl font-black mt-2">Visual Ward Matrix & Emergency Care</h1>
          <p className="text-xs text-rose-100 mt-1">Bed occupancy tracking, inpatient care observations & rapid ER triage</p>
        </div>

        <button
          onClick={() => navigate('/emergency')}
          className="flex items-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
        >
          <Siren className="w-4 h-4" /> Rapid ER Triage
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Ward Wards" value={wards.length} subtitle="General & Private Wards" icon={<BedDouble className="w-5 h-5" />} color="rose" />
        <StatCard title="Emergency Cases" value={emergencyCases.length} subtitle="Active ER Triage" icon={<Siren className="w-5 h-5" />} color="rose" />
        <StatCard title="Nursing Observations" value={12} subtitle="Vitals Recorded Today" icon={<HeartPulse className="w-5 h-5" />} color="emerald" />
      </div>

      {/* ER Triage Alert Feed */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Siren className="w-4 h-4 text-rose-600" /> Active Emergency Triage Cases
          </h3>
          <button onClick={() => navigate('/emergency')} className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1">
            Open ER Station <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {emergencyCases.map((er: any) => (
            <div key={er.id} className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200 flex justify-between items-start">
              <div>
                <span className="px-2 py-0.5 rounded bg-rose-600 text-white font-bold text-[10px]">
                  {er.triage_level} PRIORITY
                </span>
                <h4 className="font-bold text-slate-900 text-sm mt-2">{er.patient_name}</h4>
                <p className="text-slate-600 mt-1">{er.chief_complaint}</p>
              </div>
              <StatusBadge status={er.status} />
            </div>
          ))}
        </div>
      </div>

      {/* Visual Bed Grid */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
        <h3 className="text-sm font-bold text-slate-800 mb-4">Visual Ward Bed Matrix</h3>
        <VisualBedGrid wards={wards} />
      </div>
    </div>
  );
};
