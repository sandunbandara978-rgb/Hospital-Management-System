import React from 'react';
import { useAuth, UserRole } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  Shield,
  Stethoscope,
  HeartPulse,
  Clock,
  Pill,
  FlaskConical,
  Receipt,
  User,
  Building2,
  ArrowRight,
} from 'lucide-react';

interface RoleOption {
  role: UserRole;
  title: string;
  subtitle: string;
  email: string;
  icon: React.ReactNode;
  color: string;
  bgLight: string;
  borderColor: string;
}

export const Login: React.FC = () => {
  const { loginRole } = useAuth();
  const navigate = useNavigate();

  const roleOptions: RoleOption[] = [
    {
      role: 'SUPER_ADMIN',
      title: 'Super Administrator',
      subtitle: 'Complete system access, operations & audit trail',
      email: 'admin@hms.com',
      icon: <Shield className="w-6 h-6" />,
      color: 'text-indigo-600',
      bgLight: 'bg-indigo-50 hover:bg-indigo-100/80',
      borderColor: 'border-indigo-200',
    },
    {
      role: 'HOSPITAL_ADMIN',
      title: 'Hospital Administrator',
      subtitle: 'Staff roster, departments, reports & analytics',
      email: 'hospadmin@hms.com',
      icon: <Building2 className="w-6 h-6" />,
      color: 'text-sky-600',
      bgLight: 'bg-sky-50 hover:bg-sky-100/80',
      borderColor: 'border-sky-200',
    },
    {
      role: 'DOCTOR',
      title: 'Consultant Specialist / Doctor',
      subtitle: 'OPD queue, consultations desk, EMR & prescriptions',
      email: 'doctor.cardio@hms.com',
      icon: <Stethoscope className="w-6 h-6" />,
      color: 'text-purple-600',
      bgLight: 'bg-purple-50 hover:bg-purple-100/80',
      borderColor: 'border-purple-200',
    },
    {
      role: 'NURSE',
      title: 'Nursing Staff',
      subtitle: 'Visual ward & bed grid, ER triage & observations',
      email: 'nurse.joy@hms.com',
      icon: <HeartPulse className="w-6 h-6" />,
      color: 'text-rose-600',
      bgLight: 'bg-rose-50 hover:bg-rose-100/80',
      borderColor: 'border-rose-200',
    },
    {
      role: 'RECEPTIONIST',
      title: 'Reception Desk',
      subtitle: 'Patient registration, appointment booking & OPD tokens',
      email: 'reception.sam@hms.com',
      icon: <Clock className="w-6 h-6" />,
      color: 'text-amber-600',
      bgLight: 'bg-amber-50 hover:bg-amber-100/80',
      borderColor: 'border-amber-200',
    },
    {
      role: 'PHARMACIST',
      title: 'Pharmacy Desk',
      subtitle: 'Prescription dispensing, batch expiry & stock management',
      email: 'pharmacy.linda@hms.com',
      icon: <Pill className="w-6 h-6" />,
      color: 'text-emerald-600',
      bgLight: 'bg-emerald-50 hover:bg-emerald-100/80',
      borderColor: 'border-emerald-200',
    },
    {
      role: 'LAB_TECHNICIAN',
      title: 'Laboratory Technician',
      subtitle: 'LIS test requests, sample collection & verified reports',
      email: 'lab.tech@hms.com',
      icon: <FlaskConical className="w-6 h-6" />,
      color: 'text-teal-600',
      bgLight: 'bg-teal-50 hover:bg-teal-100/80',
      borderColor: 'border-teal-200',
    },
    {
      role: 'ACCOUNTANT',
      title: 'Finance & Accountant',
      subtitle: 'Invoicing, cashier receipts & insurance claims',
      email: 'accountant@hms.com',
      icon: <Receipt className="w-6 h-6" />,
      color: 'text-blue-600',
      bgLight: 'bg-blue-50 hover:bg-blue-100/80',
      borderColor: 'border-blue-200',
    },
    {
      role: 'PATIENT',
      title: 'Patient Portal',
      subtitle: 'View medical history, prescriptions & appointments',
      email: 'patient.john@hms.com',
      icon: <User className="w-6 h-6" />,
      color: 'text-cyan-600',
      bgLight: 'bg-cyan-50 hover:bg-cyan-100/80',
      borderColor: 'border-cyan-200',
    },
  ];

  const handleRoleSelect = (role: UserRole, email: string, title: string) => {
    loginRole(role, email, title);
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-sky-950 flex flex-col justify-between p-6">
      {/* Header */}
      <div className="max-w-6xl mx-auto w-full flex items-center justify-between pt-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-sky-500 text-white flex items-center justify-center shadow-lg shadow-sky-500/30">
            <Activity className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight">CAREFIRST HMS</h1>
            <p className="text-[10px] text-sky-200 uppercase tracking-widest font-semibold">Enterprise Medical System</p>
          </div>
        </div>

        <div className="hidden sm:block text-right">
          <span className="text-xs font-bold text-sky-300 px-3 py-1 bg-sky-500/10 rounded-full border border-sky-400/20">
            Select Role to Access System
          </span>
        </div>
      </div>

      {/* Main Role Selection Grid */}
      <div className="max-w-6xl mx-auto w-full py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-black text-white tracking-tight">Hospital Role Access Portal</h2>
          <p className="text-sm text-slate-300 mt-2">Click any role below to launch the HMS workspace with full role permissions</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {roleOptions.map((opt) => (
            <div
              key={opt.role}
              onClick={() => handleRoleSelect(opt.role, opt.email, opt.title)}
              className={`p-5 rounded-3xl bg-white/95 backdrop-blur-md border ${opt.borderColor} shadow-lg hover:shadow-2xl transition-all hover:-translate-y-1 cursor-pointer flex flex-col justify-between group`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 rounded-2xl ${opt.bgLight} ${opt.color} flex items-center justify-center transition-colors`}>
                    {opt.icon}
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                    {opt.role.replace('_', ' ')}
                  </span>
                </div>

                <div className="mt-4">
                  <h3 className="text-base font-extrabold text-slate-900 group-hover:text-sky-600 transition-colors">{opt.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{opt.subtitle}</p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-sky-600 group-hover:text-sky-700">
                <span>Enter Workspace</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="max-w-6xl mx-auto w-full text-center text-xs text-slate-400 pb-4">
        CareFirst HMS Enterprise Architecture | Nawaloka Operational Design Standard
      </div>
    </div>
  );
};
