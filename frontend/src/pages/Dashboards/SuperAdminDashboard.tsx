import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { StatCard } from '../../components/StatCard';
import { Users, Calendar, BedDouble, Siren, FlaskConical, Pill, DollarSign, ShieldCheck, Activity, ArrowUpRight, ShieldAlert, FileText } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, CartesianGrid } from 'recharts';
import { useNavigate } from 'react-router-dom';

export const SuperAdminDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [mRes, rRes, aRes] = await Promise.all([
          api.get('/reports/dashboard-metrics'),
          api.get('/reports/revenue-chart'),
          api.get('/audit-logs?limit=5'),
        ]);

        if (mRes.data.success) setMetrics(mRes.data.data);
        if (rRes.data.success) setRevenueData(rRes.data.data);
        if (aRes.data.success) setAuditLogs(aRes.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  if (isLoading) return <div className="p-8 text-center text-slate-500 text-sm">Loading Super Admin Workspace...</div>;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-sky-950 p-6 rounded-3xl text-white shadow-xl flex justify-between items-center">
        <div>
          <span className="text-[10px] font-bold px-2.5 py-1 bg-indigo-500/20 text-indigo-300 rounded-full border border-indigo-400/30 uppercase tracking-widest">
            SUPER ADMIN EXECUTIVE SUITE
          </span>
          <h1 className="text-2xl font-black mt-2">Hospital Command & Governance Center</h1>
          <p className="text-xs text-slate-300 mt-1">Full system control, security audit logs, enterprise metrics & hospital finances</p>
        </div>

        <button
          onClick={() => navigate('/audit-logs')}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md transition-colors"
        >
          <ShieldAlert className="w-4 h-4" /> View Security Audit Trail
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Total System Patients" value={metrics?.totalPatients || 0} subtitle="Lifetime Registry" icon={<Users className="w-5 h-5" />} color="blue" />
        <StatCard title="Total Revenue" value={`LKR ${(metrics?.todayRevenue || 0).toLocaleString()}`} subtitle="Today's Collections" icon={<DollarSign className="w-5 h-5" />} color="emerald" />
        <StatCard title="Active Inpatients" value={metrics?.admittedPatients || 0} subtitle="Ward Occupancy" icon={<BedDouble className="w-5 h-5" />} color="purple" />
        <StatCard title="Security Alerts" value={auditLogs.length} subtitle="System Audit Logs" icon={<ShieldCheck className="w-5 h-5" />} color="rose" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 mb-4">Enterprise Revenue Growth</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip formatter={(val: any) => [`LKR ${parseFloat(val).toLocaleString()}`, 'Revenue']} />
                <Area type="monotone" dataKey="total_revenue" stroke="#6366f1" fill="#e0e7ff" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-bold text-slate-800">Recent Security Audit Logs</h3>
            <button onClick={() => navigate('/audit-logs')} className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1">
              View All Logs <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3 text-xs">
            {auditLogs.map((log: any) => (
              <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                <div>
                  <p className="font-bold text-slate-900">{log.user_email || 'System'}</p>
                  <p className="text-slate-500 mt-0.5">{log.action} - {log.description}</p>
                </div>
                <span className="font-mono text-[10px] text-slate-400">{new Date(log.created_at).toLocaleTimeString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
