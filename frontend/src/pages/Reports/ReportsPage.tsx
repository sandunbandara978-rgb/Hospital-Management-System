import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { BarChart3, Download, Printer, Filter } from 'lucide-react';
import { PrintableReport } from '../../components/PrintableReport';
import { Modal } from '../../components/Modal';

export const ReportsPage: React.FC = () => {
  const [metrics, setMetrics] = useState<any>(null);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [mRes, rRes] = await Promise.all([
          api.get('/reports/dashboard-metrics'),
          api.get('/reports/revenue-chart'),
        ]);
        if (mRes.data.success) setMetrics(mRes.data.data);
        if (rRes.data.success) setRevenueData(rRes.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchReports();
  }, []);

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Metric,Value\n' +
      `Total Registered Patients,${metrics?.totalPatients || 0}\n` +
      `Today Appointments,${metrics?.todayAppointments || 0}\n` +
      `Admitted Patients,${metrics?.admittedPatients || 0}\n` +
      `Available Beds,${metrics?.beds?.available || 0}\n` +
      `Occupied Beds,${metrics?.beds?.occupied || 0}\n` +
      `Today Revenue (LKR),${metrics?.todayRevenue || 0}\n` +
      `Outstanding Balance (LKR),${metrics?.outstandingPayments || 0}\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `hms_hospital_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Hospital Executive Reports & Analytics</h1>
          <p className="text-xs text-slate-500">Financial revenue, bed occupancy, doctor performance & CSV/PDF export</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
          >
            <Download className="w-4 h-4" /> Export CSV Data
          </button>
          <button
            onClick={() => setIsPrintModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
          >
            <Printer className="w-4 h-4" /> Official PDF Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800">Financial Summary</h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between p-3 bg-slate-50 rounded-xl">
              <span className="text-slate-500">Today Revenue</span>
              <span className="font-bold font-mono text-emerald-700">LKR {(metrics?.todayRevenue || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between p-3 bg-slate-50 rounded-xl">
              <span className="text-slate-500">Outstanding Receivable Balance</span>
              <span className="font-bold font-mono text-rose-600">LKR {(metrics?.outstandingPayments || 0).toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800">Hospital Operational Capacity</h3>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between p-3 bg-slate-50 rounded-xl">
              <span className="text-slate-500">Total Wards Capacity</span>
              <span className="font-bold font-mono text-slate-900">{metrics?.beds?.total || 0} Beds</span>
            </div>
            <div className="flex justify-between p-3 bg-slate-50 rounded-xl">
              <span className="text-slate-500">Bed Occupancy Rate</span>
              <span className="font-bold font-mono text-sky-700">
                {metrics?.beds?.total ? Math.round((metrics.beds.occupied / metrics.beds.total) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Printable Executive PDF Modal */}
      <Modal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} title="Official Hospital Executive Report" maxWidth="4xl">
        <PrintableReport title="NAWALOKA-STYLE EXECUTIVE HOSPITAL SUMMARY REPORT">
          <div className="space-y-6 text-xs">
            <div className="grid grid-cols-2 gap-4 border-b pb-4">
              <div><p className="text-slate-400">Report Period:</p><p className="font-bold text-slate-900">Current Month Financial & Inpatient Review</p></div>
              <div><p className="text-slate-400">Generated By:</p><p className="font-bold text-slate-900">Hospital Administrator</p></div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 bg-slate-50 rounded-xl"><p className="text-slate-500">Total Registered Patients</p><p className="text-lg font-bold text-slate-900 mt-1">{metrics?.totalPatients}</p></div>
              <div className="p-3 bg-slate-50 rounded-xl"><p className="text-slate-500">Inpatient Admissions</p><p className="text-lg font-bold text-sky-700 mt-1">{metrics?.admittedPatients}</p></div>
              <div className="p-3 bg-slate-50 rounded-xl"><p className="text-slate-500">Emergency Triage Cases</p><p className="text-lg font-bold text-rose-600 mt-1">{metrics?.emergencyCases}</p></div>
            </div>
          </div>
        </PrintableReport>
      </Modal>
    </div>
  );
};
