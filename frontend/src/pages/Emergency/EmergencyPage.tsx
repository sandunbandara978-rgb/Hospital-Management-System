import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { Siren, PlusCircle, AlertCircle, Activity, UserCheck } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

export const EmergencyPage: React.FC = () => {
  const [cases, setCases] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    patientId: '',
    tempPatientName: '',
    triageLevel: 'CRITICAL',
    chiefComplaint: '',
    bp: '90/60',
    hr: '110',
    spo2: '92',
    assignedDoctorId: '',
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [cRes, pRes, dRes] = await Promise.all([
        api.get('/emergency'),
        api.get('/patients?limit=50'),
        api.get('/doctors'),
      ]);
      if (cRes.data.success) setCases(cRes.data.data);
      if (pRes.data.success) setPatients(pRes.data.data);
      if (dRes.data.success) setDoctors(dRes.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRegisterER = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        patientId: formData.patientId || null,
        tempPatientName: formData.tempPatientName || 'Unidentified Trauma Patient',
        triageLevel: formData.triageLevel,
        chiefComplaint: formData.chiefComplaint,
        vitalsJson: { bp: formData.bp, hr: formData.hr, spo2: formData.spo2 },
        assignedDoctorId: formData.assignedDoctorId || null,
      };

      const res = await api.post('/emergency', payload);
      if (res.data.success) {
        setIsModalOpen(false);
        fetchData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to register ER case');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await api.patch(`/emergency/${id}/status`, { status });
      fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-rose-950 p-6 rounded-3xl text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-widest">
            <Siren className="w-4 h-4 animate-bounce" /> Emergency Department Triage Center
          </div>
          <h1 className="text-2xl font-black mt-1">24/7 Critical Care & Trauma Unit</h1>
          <p className="text-xs text-rose-200 mt-1">Priority Classification: CRITICAL, HIGH, MEDIUM, LOW</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-2xl shadow-lg transition-all"
        >
          <PlusCircle className="w-4.5 h-4.5" /> Rapid Triage Registration
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((level) => {
          const levelCases = cases.filter((c) => c.triage_level === level);
          const borderColors: Record<string, string> = {
            CRITICAL: 'border-rose-500 bg-rose-50/20',
            HIGH: 'border-amber-500 bg-amber-50/20',
            MEDIUM: 'border-sky-500 bg-sky-50/20',
            LOW: 'border-emerald-500 bg-emerald-50/20',
          };

          return (
            <div key={level} className={`p-4 rounded-2xl border-2 ${borderColors[level]} space-y-3`}>
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-xs font-black uppercase tracking-wider">{level} PRIORITY</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-white shadow-xs">{levelCases.length}</span>
              </div>

              <div className="space-y-3">
                {levelCases.length === 0 ? (
                  <p className="text-center py-6 text-slate-400 text-xs font-semibold">No cases in {level}</p>
                ) : (
                  levelCases.map((c) => (
                    <div key={c.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2 text-xs">
                      <div className="flex justify-between items-start">
                        <span className="font-mono font-bold text-rose-700">{c.emergency_number}</span>
                        <StatusBadge status={c.status} />
                      </div>
                      <h4 className="font-bold text-slate-900">{c.patient_name || c.temp_patient_name}</h4>
                      <p className="text-slate-600 font-medium">{c.chief_complaint}</p>
                      {c.doctor_name && <p className="text-purple-700 font-semibold">Dr. {c.doctor_name}</p>}

                      <div className="pt-2 flex justify-between gap-1 border-t border-slate-100">
                        {c.status === 'IN_TRIAGE' && (
                          <button
                            onClick={() => handleStatusChange(c.id, 'UNDER_TREATMENT')}
                            className="w-full py-1 bg-sky-600 text-white font-bold text-[10px] rounded"
                          >
                            Begin Treatment
                          </button>
                        )}
                        {c.status === 'UNDER_TREATMENT' && (
                          <button
                            onClick={() => handleStatusChange(c.id, 'DISCHARGED')}
                            className="w-full py-1 bg-emerald-600 text-white font-bold text-[10px] rounded"
                          >
                            Discharge ER
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Rapid Triage Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Rapid Emergency Triage Entry">
        <form onSubmit={handleRegisterER} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Triage Priority Level</label>
            <select
              value={formData.triageLevel}
              onChange={(e) => setFormData({ ...formData, triageLevel: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-rose-700"
            >
              <option value="CRITICAL">CRITICAL (Immediate Life Threat)</option>
              <option value="HIGH">HIGH (Urgent Medical Condition)</option>
              <option value="MEDIUM">MEDIUM (Semi-Urgent)</option>
              <option value="LOW">LOW (Non-Urgent)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Registered Patient (Optional)</label>
              <select
                value={formData.patientId}
                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-semibold"
              >
                <option value="">-- Unidentified / Walk-in --</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>{p.full_name} ({p.patient_number})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Temp / Unknown Name</label>
              <input
                type="text"
                value={formData.tempPatientName}
                onChange={(e) => setFormData({ ...formData, tempPatientName: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Chief Complaint</label>
            <textarea
              required
              rows={2}
              value={formData.chiefComplaint}
              onChange={(e) => setFormData({ ...formData, chiefComplaint: e.target.value })}
              placeholder="e.g. Severe chest pain, acute dyspnea, trauma bleed"
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-semibold"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-rose-600 text-white font-bold text-xs rounded-xl shadow-md">Register Emergency Case</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
