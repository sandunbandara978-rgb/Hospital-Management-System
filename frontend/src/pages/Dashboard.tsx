import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { SuperAdminDashboard } from './Dashboards/SuperAdminDashboard';
import { DoctorDashboard } from './Dashboards/DoctorDashboard';
import { NurseDashboard } from './Dashboards/NurseDashboard';
import { PharmacistDashboard } from './Dashboards/PharmacistDashboard';
import { LabTechDashboard } from './Dashboards/LabTechDashboard';
import { AccountantDashboard } from './Dashboards/AccountantDashboard';
import { PatientPortalDashboard } from './Dashboards/PatientPortalDashboard';

import api from '../api/client';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import {
  Users,
  Calendar,
  BedDouble,
  Siren,
  FlaskConical,
  Pill,
  DollarSign,
  AlertTriangle,
  Activity,
  ArrowUpRight,
  UserPlus,
  PlusCircle,
  Clock,
  Receipt,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid } from 'recharts';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<any>(null);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [regData, setRegData] = useState<any[]>([]);
  const [deptData, setDeptData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [mRes, rRes, regRes, dRes] = await Promise.all([
          api.get('/reports/dashboard-metrics'),
          api.get('/reports/revenue-chart'),
          api.get('/reports/patient-registrations'),
          api.get('/reports/department-performance'),
        ]);

        if (mRes.data.success) setMetrics(mRes.data.data);
        if (rRes.data.success) setRevenueData(rRes.data.data);
        if (regRes.data.success) setRegData(regRes.data.data);
        if (dRes.data.success) setDeptData(dRes.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Tailored role dashboards
  if (user?.role === 'SUPER_ADMIN') return <SuperAdminDashboard />;
  if (user?.role === 'DOCTOR') return <DoctorDashboard />;
  if (user?.role === 'NURSE') return <NurseDashboard />;
  if (user?.role === 'PHARMACIST') return <PharmacistDashboard />;
  if (user?.role === 'LAB_TECHNICIAN') return <LabTechDashboard />;
  if (user?.role === 'ACCOUNTANT') return <AccountantDashboard />;
  if (user?.role === 'PATIENT') return <PatientPortalDashboard />;

  // Default Hospital Admin & Staff Command Center Dashboard
  if (isLoading) {
    return <div className="p-8 text-center text-slate-500 font-semibold text-sm">Loading Command Center...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-sky-950 p-6 rounded-3xl text-white shadow-xl">
        <div>
          <span className="text-[10px] font-bold px-2.5 py-1 bg-sky-500/20 text-sky-300 rounded-full border border-sky-400/30 uppercase tracking-widest">
            Hospital Operations Portal
          </span>
          <h1 className="text-2xl font-black mt-2">Hospital Command Center Dashboard</h1>
          <p className="text-xs text-slate-300 mt-1">Logged in as {user?.fullName} ({user?.role})</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => navigate('/patients')}
            className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-xl shadow-md transition-colors"
          >
            <UserPlus className="w-4 h-4" /> Register Patient
          </button>
          <button
            onClick={() => navigate('/appointments')}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 transition-colors"
          >
            <PlusCircle className="w-4 h-4" /> Book Appointment
          </button>
        </div>
      </div>

      {/* Quick Operations Launchpad */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <button
          onClick={() => navigate('/opd')}
          className="p-4 bg-white hover:bg-sky-50/50 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3 transition-colors text-left group"
        >
          <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700 group-hover:bg-sky-600 group-hover:text-white transition-colors">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">OPD Live Queue</p>
            <p className="text-[10px] text-slate-500">Call tokens & waitlist</p>
          </div>
        </button>

        <button
          onClick={() => navigate('/emergency')}
          className="p-4 bg-white hover:bg-rose-50/50 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3 transition-colors text-left group"
        >
          <div className="p-2.5 rounded-xl bg-rose-100 text-rose-700 group-hover:bg-rose-600 group-hover:text-white transition-colors">
            <Siren className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">ER Triage Desk</p>
            <p className="text-[10px] text-slate-500">Rapid critical care</p>
          </div>
        </button>

        <button
          onClick={() => navigate('/pharmacy')}
          className="p-4 bg-white hover:bg-amber-50/50 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3 transition-colors text-left group"
        >
          <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700 group-hover:bg-amber-600 group-hover:text-white transition-colors">
            <Pill className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">Pharmacy Desk</p>
            <p className="text-[10px] text-slate-500">Dispense prescriptions</p>
          </div>
        </button>

        <button
          onClick={() => navigate('/billing')}
          className="p-4 bg-white hover:bg-emerald-50/50 rounded-2xl border border-slate-200/80 shadow-xs flex items-center gap-3 transition-colors text-left group"
        >
          <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            <Receipt className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">Billing & Cashier</p>
            <p className="text-[10px] text-slate-500">Invoices & payments</p>
          </div>
        </button>
      </div>

      {/* 8 Command Center Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total Registered Patients" value={metrics?.totalPatients || 0} subtitle="Lifetime Patients" icon={<Users className="w-5 h-5" />} color="blue" />
        <StatCard title="Today's Appointments" value={metrics?.todayAppointments || 0} subtitle="OPD & Consultations" icon={<Calendar className="w-5 h-5" />} color="purple" />
        <StatCard title="Admitted Patients" value={metrics?.admittedPatients || 0} subtitle="Active Inpatients" icon={<BedDouble className="w-5 h-5" />} color="emerald" />
        <StatCard title="Emergency Cases" value={metrics?.emergencyCases || 0} subtitle="Active ER Triage" icon={<Siren className="w-5 h-5" />} color="rose" />
      </div>

      {/* Analytics Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Monthly Revenue Trend (LKR)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip formatter={(val: any) => [`LKR ${parseFloat(val).toLocaleString()}`, 'Revenue']} />
                <Area type="monotone" dataKey="total_revenue" stroke="#0284c7" fill="#e0f2fe" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Department Performance</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="department_name" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip formatter={(val: any) => [val, 'Appointments']} />
                <Bar dataKey="total_appointments" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
