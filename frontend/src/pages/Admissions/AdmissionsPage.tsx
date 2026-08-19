import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { DoorOpen, UserPlus, LogOut, FileText } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { PrintableReport } from '../../components/PrintableReport';

export const AdmissionsPage: React.FC = () => {
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [availableBeds, setAvailableBeds] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isAdmitModalOpen, setIsAdmitModalOpen] = useState(false);
  const [isDischargeModalOpen, setIsDischargeModalOpen] = useState(false);
  const [selectedAdmission, setSelectedAdmission] = useState<any>(null);

  const [admitForm, setAdmitForm] = useState({
    patientId: '',
    doctorId: '',
    bedId: '',
    admissionReason: '',
    initialDiagnosis: '',
  });

  const [dischargeForm, setDischargeForm] = useState({
    dischargeReason: 'Recovered & Medically Stable',
    dischargeSummary: '',
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [aRes, pRes, dRes, bRes] = await Promise.all([
        api.get('/admissions'),
        api.get('/patients?limit=50'),
        api.get('/doctors'),
        api.get('/wards/beds/available'),
      ]);
      if (aRes.data.success) setAdmissions(aRes.data.data);
      if (pRes.data.success) setPatients(pRes.data.data);
      if (dRes.data.success) setDoctors(dRes.data.data);
      if (bRes.data.success) setAvailableBeds(bRes.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const selectedBed = availableBeds.find((b) => b.bed_id === admitForm.bedId);
    if (!selectedBed) return alert('Please select a bed');

    try {
      const payload = {
        patientId: admitForm.patientId,
        doctorId: admitForm.doctorId,
        wardId: selectedBed.ward_name, // Backend resolves bed mapping
        roomId: selectedBed.room_number,
        bedId: selectedBed.bed_id,
        admissionReason: admitForm.admissionReason,
        initialDiagnosis: admitForm.initialDiagnosis,
      };

      const res = await api.post('/admissions', payload);
      if (res.data.success) {
        setIsAdmitModalOpen(false);
        fetchData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to admit patient');
    }
  };

  const handleDischarge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAdmission) return;

    try {
      const payload = {
        admissionId: selectedAdmission.id,
        dischargeReason: dischargeForm.dischargeReason,
        dischargeSummary: dischargeForm.dischargeSummary,
        doctorId: selectedAdmission.doctor_id,
      };

      const res = await api.post('/admissions/discharge', payload);
      if (res.data.success) {
        setIsDischargeModalOpen(false);
        fetchData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to discharge patient');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Inpatient Admission & Discharge Desk</h1>
          <p className="text-xs text-slate-500">Manage inpatient bed allocations, active stay tracking & discharge summaries</p>
        </div>
        <button
          onClick={() => setIsAdmitModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-sm"
        >
          <UserPlus className="w-4 h-4" /> Admit Inpatient
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase">
            <tr>
              <th className="p-4">Adm No</th>
              <th className="p-4">Patient</th>
              <th className="p-4">Ward & Bed</th>
              <th className="p-4">Attending Doctor</th>
              <th className="p-4">Admission Date</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {isLoading ? (
              <tr><td colSpan={7} className="p-8 text-center text-slate-400">Loading admissions...</td></tr>
            ) : admissions.length === 0 ? (
              <tr><td colSpan={7} className="p-8 text-center text-slate-400">No inpatient admissions.</td></tr>
            ) : (
              admissions.map((adm) => (
                <tr key={adm.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="p-4 font-mono font-bold text-sky-700">{adm.admission_number}</td>
                  <td className="p-4 font-semibold text-slate-900">{adm.patient_name} ({adm.patient_number})</td>
                  <td className="p-4">{adm.ward_name} - {adm.room_number} ({adm.bed_number})</td>
                  <td className="p-4">{adm.doctor_name}</td>
                  <td className="p-4 font-mono">{new Date(adm.admission_date).toLocaleString()}</td>
                  <td className="p-4"><StatusBadge status={adm.status} /></td>
                  <td className="p-4 text-right">
                    {adm.status === 'ADMITTED' && (
                      <button
                        onClick={() => {
                          setSelectedAdmission(adm);
                          setIsDischargeModalOpen(true);
                        }}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-lg border border-rose-200 transition-colors"
                      >
                        Process Discharge
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Admit Modal */}
      <Modal isOpen={isAdmitModalOpen} onClose={() => setIsAdmitModalOpen(false)} title="New Inpatient Admission">
        <form onSubmit={handleAdmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Patient</label>
            <select
              required
              value={admitForm.patientId}
              onChange={(e) => setAdmitForm({ ...admitForm, patientId: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-semibold"
            >
              <option value="">-- Choose Patient --</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>{p.full_name} ({p.patient_number})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Attending Doctor</label>
            <select
              required
              value={admitForm.doctorId}
              onChange={(e) => setAdmitForm({ ...admitForm, doctorId: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-semibold"
            >
              <option value="">-- Choose Doctor --</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.full_name} ({d.specialization})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Allocate Available Bed</label>
            <select
              required
              value={admitForm.bedId}
              onChange={(e) => setAdmitForm({ ...admitForm, bedId: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-semibold"
            >
              <option value="">-- Choose Available Bed --</option>
              {availableBeds.map((b) => (
                <option key={b.bed_id} value={b.bed_id}>
                  {b.ward_name} | {b.room_number} | Bed: {b.bed_number}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Admission Reason & Initial Diagnosis</label>
            <textarea
              required
              rows={3}
              value={admitForm.admissionReason}
              onChange={(e) => setAdmitForm({ ...admitForm, admissionReason: e.target.value, initialDiagnosis: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-medium"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsAdmitModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-sky-600 text-white font-bold text-xs rounded-xl shadow-md">Admit Patient</button>
          </div>
        </form>
      </Modal>

      {/* Discharge Summary Modal */}
      <Modal isOpen={isDischargeModalOpen} onClose={() => setIsDischargeModalOpen(false)} title="Process Discharge Summary">
        <form onSubmit={handleDischarge} className="space-y-4">
          <div className="p-3 bg-slate-50 rounded-xl text-xs">
            <p><span className="text-slate-400">Patient:</span> <span className="font-bold">{selectedAdmission?.patient_name}</span></p>
            <p><span className="text-slate-400">Admission No:</span> <span className="font-bold font-mono">{selectedAdmission?.admission_number}</span></p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Discharge Reason</label>
            <input
              type="text"
              required
              value={dischargeForm.dischargeReason}
              onChange={(e) => setDischargeForm({ ...dischargeForm, dischargeReason: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Comprehensive Discharge Summary & Take-Home Instructions</label>
            <textarea
              required
              rows={4}
              value={dischargeForm.dischargeSummary}
              onChange={(e) => setDischargeForm({ ...dischargeForm, dischargeSummary: e.target.value })}
              placeholder="Patient is hemodynamically stable. Continue oral medications..."
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-medium"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsDischargeModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-rose-600 text-white font-bold text-xs rounded-xl shadow-md">Complete Discharge & Free Bed</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
