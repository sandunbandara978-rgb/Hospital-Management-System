import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { StatCard } from '../../components/StatCard';
import { StatusBadge } from '../../components/StatusBadge';
import { User, Calendar, Pill, FlaskConical, Receipt, FileText, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const PatientPortalDashboard: React.FC = () => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [prescriptions, setPrescriptions] = useState<any[]>([]);
  const [labRequests, setLabRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [aRes, rxRes, lRes] = await Promise.all([
          api.get('/appointments'),
          api.get('/pharmacy/prescriptions'),
          api.get('/laboratory/requests'),
        ]);
        if (aRes.data.success) setAppointments(aRes.data.data);
        if (rxRes.data.success) setPrescriptions(rxRes.data.data);
        if (lRes.data.success) setLabRequests(lRes.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) return <div className="p-8 text-center text-slate-500 text-sm">Loading Patient Portal...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-cyan-900 via-sky-800 to-indigo-900 p-6 rounded-3xl text-white shadow-xl flex justify-between items-center">
        <div>
          <span className="text-[10px] font-bold px-2.5 py-1 bg-cyan-500/20 text-cyan-300 rounded-full border border-cyan-400/30 uppercase tracking-widest">
            PATIENT PERSONAL HEALTH PORTAL
          </span>
          <h1 className="text-2xl font-black mt-2">Welcome Back, John Doe</h1>
          <p className="text-xs text-cyan-100 mt-1">Patient Number: P-2026-00001 | Access your health records, prescriptions & lab reports</p>
        </div>

        <button
          onClick={() => navigate('/patients/p-1')}
          className="flex items-center gap-2 px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
        >
          <User className="w-4 h-4" /> My Full Health Profile
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="My Appointments" value={appointments.length} subtitle="Upcoming Visits" icon={<Calendar className="w-5 h-5" />} color="blue" />
        <StatCard title="My Prescriptions" value={prescriptions.length} subtitle="Issued Medications" icon={<Pill className="w-5 h-5" />} color="emerald" />
        <StatCard title="My Lab Reports" value={labRequests.length} subtitle="Verified Test Reports" icon={<FlaskConical className="w-5 h-5" />} color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appointments */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-4">My Appointments</h3>
          <div className="space-y-3 text-xs">
            {appointments.map((a: any) => (
              <div key={a.id} className="p-4 rounded-2xl bg-sky-50/50 border border-sky-100 flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-sky-800 text-sm">{a.appointment_number}</span>
                  <p className="text-slate-900 font-bold mt-1">{a.doctor_name} ({a.department_name})</p>
                  <p className="text-slate-500">{new Date(a.appointment_date).toLocaleString()}</p>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </div>

        {/* Prescriptions */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-4">My Prescriptions</h3>
          <div className="space-y-3 text-xs">
            {prescriptions.map((rx: any) => (
              <div key={rx.id} className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-emerald-800 text-sm">{rx.prescription_number}</span>
                  <p className="text-slate-900 font-bold mt-1">Prescribed by {rx.doctor_name}</p>
                </div>
                <StatusBadge status={rx.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
