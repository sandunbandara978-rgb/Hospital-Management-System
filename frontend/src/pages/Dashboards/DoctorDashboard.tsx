import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { Stethoscope, Clock, Users, Calendar, Pill, FlaskConical, ArrowRight, PlayCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const DoctorDashboard: React.FC = () => {
  const [opdQueue, setOpdQueue] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [qRes, aRes] = await Promise.all([
          api.get('/opd/queue'),
          api.get('/appointments'),
        ]);
        if (qRes.data.success) setOpdQueue(qRes.data.data);
        if (aRes.data.success) setAppointments(aRes.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) return <div className="p-8 text-center text-slate-500 text-sm">Loading Doctor Workbench...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-purple-900 via-purple-800 to-indigo-900 p-6 rounded-3xl text-white shadow-xl flex justify-between items-center">
        <div>
          <span className="text-[10px] font-bold px-2.5 py-1 bg-purple-500/20 text-purple-300 rounded-full border border-purple-400/30 uppercase tracking-widest">
            CONSULTANT DOCTOR WORKBENCH
          </span>
          <h1 className="text-2xl font-black mt-2">OPD Clinic & Consultation Desk</h1>
          <p className="text-xs text-purple-100 mt-1">Manage patient clinic queue, vitals observations, digital prescriptions & lab requisitioning</p>
        </div>

        <button
          onClick={() => navigate('/consultations')}
          className="flex items-center gap-2 px-5 py-3 bg-purple-500 hover:bg-purple-400 text-white font-bold text-xs rounded-2xl shadow-lg transition-colors"
        >
          <PlayCircle className="w-5 h-5" /> Launch Consultation Desk
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="OPD Waiting Queue" value={opdQueue.length} subtitle="Patients Waiting" icon={<Clock className="w-5 h-5" />} color="amber" />
        <StatCard title="Today's Consultations" value={appointments.length} subtitle="Scheduled Appts" icon={<Calendar className="w-5 h-5" />} color="purple" />
        <StatCard title="Active Prescriptions" value={4} subtitle="Issued Today" icon={<Pill className="w-5 h-5" />} color="blue" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* OPD Live Waiting List */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800">Live OPD Patient Queue</h3>
            <button onClick={() => navigate('/opd')} className="text-xs font-semibold text-purple-600 hover:text-purple-700 flex items-center gap-1">
              View OPD Queue <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {opdQueue.map((q: any) => (
              <div key={q.id} className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-purple-600 text-white font-mono font-bold text-[11px]">
                      Token #{q.token_number}
                    </span>
                    <span className="font-bold text-slate-900 text-sm">{q.patient_name}</span>
                  </div>
                  <p className="text-slate-500 mt-1">Patient ID: {q.patient_number} | Priority: {q.priority}</p>
                </div>
                <button
                  onClick={() => navigate('/consultations')}
                  className="px-3 py-1.5 bg-purple-600 text-white font-bold rounded-xl shadow-xs hover:bg-purple-700 transition-colors"
                >
                  Call Consultation
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Scheduled Appointments */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800">Today's Appointment Schedule</h3>
            <button onClick={() => navigate('/appointments')} className="text-xs font-semibold text-purple-600 hover:text-purple-700 flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 text-xs">
            {appointments.map((a: any) => (
              <div key={a.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                <div>
                  <p className="font-bold text-slate-900">{a.patient_name} ({a.patient_number})</p>
                  <p className="text-slate-500 mt-0.5">{new Date(a.appointment_date).toLocaleTimeString()} | {a.reason}</p>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
