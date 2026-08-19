import React, { useState, useEffect } from 'react';
import { Search, X, User, FileText, Bed, Stethoscope, Pill, Activity } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import { StatusBadge } from './StatusBadge';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onClose }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<any>({
    patients: [],
    doctors: [],
    invoices: [],
    admissions: [],
    prescriptions: [],
    labRequests: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchTerm.trim().length >= 2) {
        setIsLoading(true);
        try {
          const res = await api.get(`/search?query=${encodeURIComponent(searchTerm)}`);
          if (res.data.success) {
            setResults(res.data.data);
          }
        } catch (e) {
          console.error(e);
        } finally {
          setIsLoading(false);
        }
      } else {
        setResults({ patients: [], doctors: [], invoices: [], admissions: [], prescriptions: [], labRequests: [] });
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  if (!isOpen) return null;

  const handleSelect = (path: string) => {
    onClose();
    navigate(path);
  };

  const hasResults =
    results.patients.length > 0 ||
    results.doctors.length > 0 ||
    results.invoices.length > 0 ||
    results.admissions.length > 0 ||
    results.prescriptions.length > 0 ||
    results.labRequests.length > 0;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-sm flex items-start justify-center pt-20 p-4">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        <div className="flex items-center px-4 py-3 border-b border-slate-100 bg-slate-50/50">
          <Search className="w-5 h-5 text-sky-600 mr-3" />
          <input
            type="text"
            placeholder="Search patients (name/ID), doctors, invoices, admissions, prescriptions..."
            className="w-full bg-transparent border-none text-slate-800 focus:outline-none text-sm placeholder:text-slate-400 font-medium"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            autoFocus
          />
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/50">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {isLoading && <p className="text-center py-6 text-slate-500 text-sm">Searching across hospital database...</p>}

          {!isLoading && !hasResults && searchTerm.length >= 2 && (
            <p className="text-center py-6 text-slate-500 text-sm">No matching hospital records found for "{searchTerm}"</p>
          )}

          {results.patients.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center">
                <User className="w-3.5 h-3.5 mr-1.5 text-sky-600" /> Patients
              </h4>
              <div className="space-y-1">
                {results.patients.map((p: any) => (
                  <div
                    key={p.id}
                    onClick={() => handleSelect(`/patients/${p.id}`)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-sky-50/80 cursor-pointer transition-colors"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{p.full_name}</p>
                      <p className="text-xs text-slate-500">ID: {p.patient_number} | Phone: {p.phone}</p>
                    </div>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-sky-100 text-sky-800">{p.blood_group || 'O+'}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.doctors.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center">
                <Stethoscope className="w-3.5 h-3.5 mr-1.5 text-purple-600" /> Doctors
              </h4>
              <div className="space-y-1">
                {results.doctors.map((d: any) => (
                  <div
                    key={d.id}
                    onClick={() => handleSelect(`/doctors`)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-purple-50/80 cursor-pointer transition-colors"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{d.full_name}</p>
                      <p className="text-xs text-slate-500">{d.specialization} ({d.department_name})</p>
                    </div>
                    <span className="text-xs font-mono text-slate-500">{d.doctor_code}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.invoices.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center">
                <FileText className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> Invoices
              </h4>
              <div className="space-y-1">
                {results.invoices.map((inv: any) => (
                  <div
                    key={inv.id}
                    onClick={() => handleSelect(`/billing`)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-emerald-50/80 cursor-pointer transition-colors"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{inv.invoice_number}</p>
                      <p className="text-xs text-slate-500">Patient: {inv.patient_name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-slate-800">LKR {parseFloat(inv.net_amount).toLocaleString()}</p>
                      <StatusBadge status={inv.status} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.admissions.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center">
                <Bed className="w-3.5 h-3.5 mr-1.5 text-amber-600" /> Admissions
              </h4>
              <div className="space-y-1">
                {results.admissions.map((adm: any) => (
                  <div
                    key={adm.id}
                    onClick={() => handleSelect(`/admissions`)}
                    className="flex items-center justify-between p-2.5 rounded-xl hover:bg-amber-50/80 cursor-pointer transition-colors"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-800">{adm.admission_number}</p>
                      <p className="text-xs text-slate-500">Patient: {adm.patient_name} ({adm.ward_name})</p>
                    </div>
                    <StatusBadge status={adm.status} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
