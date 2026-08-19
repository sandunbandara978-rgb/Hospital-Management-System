import React, { Component, ErrorInfo, ReactNode } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth, UserRole } from './context/AuthContext';

// Layout
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';

// Pages
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { PatientsList } from './pages/Patients/PatientsList';
import { PatientProfile } from './pages/Patients/PatientProfile';
import { DoctorsList } from './pages/Doctors/DoctorsList';
import { AppointmentsPage } from './pages/Appointments/AppointmentsPage';
import { OpdPage } from './pages/OPD/OpdPage';
import { ConsultationDesk } from './pages/Consultations/ConsultationDesk';
import { EmrPage } from './pages/EMR/EmrPage';
import { WardsPage } from './pages/Wards/WardsPage';
import { AdmissionsPage } from './pages/Admissions/AdmissionsPage';
import { EmergencyPage } from './pages/Emergency/EmergencyPage';
import { LaboratoryPage } from './pages/Laboratory/LaboratoryPage';
import { PharmacyPage } from './pages/Pharmacy/PharmacyPage';
import { InventoryPage } from './pages/Inventory/InventoryPage';
import { BillingPage } from './pages/Billing/BillingPage';
import { InsurancePage } from './pages/Insurance/InsurancePage';
import { NotificationsPage } from './pages/Notifications/NotificationsPage';
import { ReportsPage } from './pages/Reports/ReportsPage';
import { AuditLogsPage } from './pages/AuditLogs/AuditLogsPage';

const queryClient = new QueryClient();

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught HMS Error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md bg-slate-800 p-8 rounded-3xl border border-slate-700 shadow-2xl">
            <h2 className="text-xl font-bold text-rose-400 mb-2">Application Interface Encountered an Error</h2>
            <p className="text-xs text-slate-400 mb-6">{this.state.error?.message || 'An unexpected rendering error occurred.'}</p>
            <button
              onClick={() => {
                localStorage.clear();
                window.location.href = '/login';
              }}
              className="px-6 py-3 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-xl shadow-lg transition-colors"
            >
              Reset Session & Go to Login
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const ProtectedLayout: React.FC<{ roles?: UserRole[] }> = ({ roles }) => {
  const { isAuthenticated, isLoading, hasRole } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center text-slate-500 text-sm">Authenticating HMS...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !hasRole(...roles)) {
    return <div className="p-8 text-center text-rose-600 font-bold">Access Denied: Insufficient Role Permissions</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-8 max-w-7xl mx-auto w-full">
          <Routes>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/patients" element={<PatientsList />} />
            <Route path="/patients/:id" element={<PatientProfile />} />
            <Route path="/doctors" element={<DoctorsList />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/opd" element={<OpdPage />} />
            <Route path="/consultations" element={<ConsultationDesk />} />
            <Route path="/emr" element={<EmrPage />} />
            <Route path="/wards" element={<WardsPage />} />
            <Route path="/admissions" element={<AdmissionsPage />} />
            <Route path="/emergency" element={<EmergencyPage />} />
            <Route path="/laboratory" element={<LaboratoryPage />} />
            <Route path="/pharmacy" element={<PharmacyPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/billing" element={<BillingPage />} />
            <Route path="/insurance" element={<InsurancePage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/audit-logs" element={<AuditLogsPage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/*" element={<ProtectedLayout />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
};

export default App;
