import React from 'react';
import { Printer } from 'lucide-react';

interface PrintableReportProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export const PrintableReport: React.FC<PrintableReportProps> = ({ title, subtitle, children }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4 print:hidden">
        <div>
          <h3 className="text-lg font-bold text-slate-800">{title}</h3>
          {subtitle && <p className="text-xs text-slate-500">{subtitle}</p>}
        </div>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-xl shadow-sm transition-colors"
        >
          <Printer className="w-4 h-4" /> Print Document
        </button>
      </div>

      <div id="printable-area" className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm print:shadow-none print:border-none">
        <div className="border-b border-slate-200 pb-6 mb-6 flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">NAWALOKA-STYLE PRIVATE HOSPITAL</h1>
            <p className="text-xs text-slate-500 mt-1">Multi-Specialty Healthcare & Clinical Care Center</p>
            <p className="text-xs text-slate-500">23 Deshamanya H K Dharmadasa Mawatha, Colombo 02</p>
            <p className="text-xs text-slate-500">Emergency Hotlines: +94 11 557 7111 | Email: info@hms.com</p>
          </div>
          <div className="text-right">
            <span className="inline-block px-3 py-1 bg-sky-50 text-sky-700 text-xs font-bold font-mono rounded-lg border border-sky-200">
              OFFICIAL MEDICAL RECORD
            </span>
            <p className="text-xs text-slate-400 font-mono mt-2">Date: {new Date().toLocaleDateString()}</p>
          </div>
        </div>

        {children}

        <div className="mt-12 pt-6 border-t border-slate-200 flex justify-between items-end text-xs text-slate-400">
          <div>
            <p className="font-semibold text-slate-600">Authorized Medical Signature</p>
            <div className="h-10 border-b border-slate-300 w-48 mt-2"></div>
            <p className="mt-1">Consultant / Hospital Registrar</p>
          </div>
          <div className="text-right">
            <p>System Generated Document</p>
            <p className="font-mono text-[10px]">Doc Hash: HMS-VERIFIED-{Math.random().toString(36).substring(2, 10).toUpperCase()}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
