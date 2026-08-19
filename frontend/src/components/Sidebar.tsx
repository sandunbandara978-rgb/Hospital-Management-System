import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth, UserRole } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Calendar,
  Clock,
  ClipboardList,
  FileSpreadsheet,
  BedDouble,
  DoorOpen,
  Siren,
  FlaskConical,
  Pill,
  Boxes,
  Receipt,
  ShieldCheck,
  BarChart3,
  ShieldAlert,
  ChevronRight,
} from 'lucide-react';

interface MenuItem {
  title: string;
  path: string;
  icon: React.ReactNode;
  roles?: UserRole[];
}

export const Sidebar: React.FC = () => {
  const { hasRole } = useAuth();

  const menuGroups: { section: string; items: MenuItem[] }[] = [
    {
      section: 'CORE OPERATIONS',
      items: [
        { title: 'Command Center', path: '/dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
        { title: 'Patients Registry', path: '/patients', icon: <Users className="w-4 h-4" /> },
        { title: 'Doctors & Schedules', path: '/doctors', icon: <Stethoscope className="w-4 h-4" /> },
        { title: 'Appointments', path: '/appointments', icon: <Calendar className="w-4 h-4" /> },
        { title: 'OPD Queue Desk', path: '/opd', icon: <Clock className="w-4 h-4" /> },
        { title: 'Consultations Desk', path: '/consultations', icon: <ClipboardList className="w-4 h-4" /> },
        { title: 'EMR Timeline', path: '/emr', icon: <FileSpreadsheet className="w-4 h-4" /> },
      ],
    },
    {
      section: 'INPATIENT & EMERGENCY',
      items: [
        { title: 'Wards & Visual Beds', path: '/wards', icon: <BedDouble className="w-4 h-4" /> },
        { title: 'Inpatient Admissions', path: '/admissions', icon: <DoorOpen className="w-4 h-4" /> },
        { title: 'Emergency Triage', path: '/emergency', icon: <Siren className="w-4 h-4 text-rose-500" /> },
      ],
    },
    {
      section: 'CLINICAL SERVICES',
      items: [
        { title: 'Laboratory Desk', path: '/laboratory', icon: <FlaskConical className="w-4 h-4" /> },
        { title: 'Pharmacy Desk', path: '/pharmacy', icon: <Pill className="w-4 h-4" /> },
        { title: 'Inventory & Supplies', path: '/inventory', icon: <Boxes className="w-4 h-4" /> },
      ],
    },
    {
      section: 'FINANCIALS & GOVERNANCE',
      items: [
        { title: 'Billing & Invoices', path: '/billing', icon: <Receipt className="w-4 h-4" /> },
        { title: 'Insurance Claims', path: '/insurance', icon: <ShieldCheck className="w-4 h-4" /> },
        { title: 'Analytics & Reports', path: '/reports', icon: <BarChart3 className="w-4 h-4" /> },
        { title: 'System Audit Logs', path: '/audit-logs', icon: <ShieldAlert className="w-4 h-4" />, roles: ['SUPER_ADMIN', 'HOSPITAL_ADMIN'] },
      ],
    },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200/80 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between">
      <div className="space-y-6">
        {menuGroups.map((group, idx) => {
          const visibleItems = group.items.filter((item) => !item.roles || hasRole(...item.roles));
          if (visibleItems.length === 0) return null;

          return (
            <div key={idx}>
              <h5 className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">{group.section}</h5>
              <div className="space-y-1">
                {visibleItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-sky-50 text-sky-700 shadow-2xs border border-sky-100 font-bold'
                          : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      {item.icon}
                      <span>{item.title}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 opacity-40" />
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/60 text-center">
        <p className="text-[11px] font-bold text-slate-700">Nawaloka-Style System</p>
        <p className="text-[10px] text-slate-400 mt-0.5">PostgreSQL Engine v1.0</p>
      </div>
    </aside>
  );
};
