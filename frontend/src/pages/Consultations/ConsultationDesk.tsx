import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { Stethoscope, Pill, FlaskConical, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ConsultationDesk: React.FC = () => {
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [medicines, setMedicines] = useState<any[]>([]);
  const [labTests, setLabTests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    chiefComplaint: '',
    symptoms: '',
    bloodPressure: '120/80',
    pulseRate: '72',
    temperature: '36.6',
    weight: '70',
    oxygenSat: '99',
    physicalExam: '',
    diagnosis: '',
    treatmentPlan: '',
    doctorNotes: '',
    followUpDate: '',
  });

  const [prescriptionItems, setPrescriptionItems] = useState<any[]>([]);
  const [selectedLabTests, setSelectedLabTests] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pRes, dRes, mRes, lRes] = await Promise.all([
          api.get('/patients?limit=50'),
          api.get('/doctors'),
          api.get('/pharmacy/medicines'),
          api.get('/laboratory/test-types'),
        ]);
        if (pRes.data.success) setPatients(pRes.data.data);
        if (dRes.data.success) setDoctors(dRes.data.data);
        if (mRes.data.success) setMedicines(mRes.data.data);
        if (lRes.data.success) setLabTests(lRes.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const addPrescriptionItem = () => {
    setPrescriptionItems([
      ...prescriptionItems,
      { medicineId: medicines[0]?.id || '', dosage: '1 Tablet', frequency: 'Twice Daily', durationDays: 7, quantity: 14 },
    ]);
  };

  const removePrescriptionItem = (index: number) => {
    setPrescriptionItems(prescriptionItems.filter((_, i) => i !== index));
  };

  const toggleLabTest = (testId: string) => {
    if (selectedLabTests.includes(testId)) {
      setSelectedLabTests(selectedLabTests.filter((id) => id !== testId));
    } else {
      setSelectedLabTests([...selectedLabTests, testId]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        patientId: formData.patientId,
        doctorId: formData.doctorId,
        chiefComplaint: formData.chiefComplaint,
        symptoms: formData.symptoms,
        vitalsJson: {
          blood_pressure: formData.bloodPressure,
          pulse_rate: formData.pulseRate,
          temperature: formData.temperature,
          weight: formData.weight,
          oxygen_sat: formData.oxygenSat,
        },
        physicalExam: formData.physicalExam,
        diagnosis: formData.diagnosis,
        treatmentPlan: formData.treatmentPlan,
        doctorNotes: formData.doctorNotes,
        followUpDate: formData.followUpDate || null,
        prescriptions: prescriptionItems,
        labRequests: selectedLabTests.map((tid) => ({ testTypeId: tid, priority: 'NORMAL' })),
      };

      const res = await api.post('/consultations', payload);
      if (res.data.success) {
        alert('Consultation recorded successfully');
        navigate(`/patients/${formData.patientId}`);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to record consultation');
    }
  };

  if (isLoading) return <div className="p-8 text-center text-slate-500 text-sm">Loading Consultation Workbench...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Doctor Consultation Workbench</h1>
          <p className="text-xs text-slate-500">Record vitals, diagnosis, issue digital prescriptions & order lab tests</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Patient & Doctor Selector */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Select Patient</label>
            <select
              required
              value={formData.patientId}
              onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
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
              value={formData.doctorId}
              onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
            >
              <option value="">-- Choose Doctor --</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.full_name} ({d.specialization})</option>
              ))}
            </select>
          </div>
        </div>

        {/* Patient Vitals Card */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-sky-600" /> Patient Vitals & Clinical Examination
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Blood Pressure</label>
              <input
                type="text"
                value={formData.bloodPressure}
                onChange={(e) => setFormData({ ...formData, bloodPressure: e.target.value })}
                className="w-full p-2 bg-slate-50 border rounded-lg text-xs font-bold font-mono text-slate-800 mt-1"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Pulse Rate (bpm)</label>
              <input
                type="text"
                value={formData.pulseRate}
                onChange={(e) => setFormData({ ...formData, pulseRate: e.target.value })}
                className="w-full p-2 bg-slate-50 border rounded-lg text-xs font-bold font-mono text-slate-800 mt-1"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Temp (°C)</label>
              <input
                type="text"
                value={formData.temperature}
                onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                className="w-full p-2 bg-slate-50 border rounded-lg text-xs font-bold font-mono text-slate-800 mt-1"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase">Weight (kg)</label>
              <input
                type="text"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                className="w-full p-2 bg-slate-50 border rounded-lg text-xs font-bold font-mono text-slate-800 mt-1"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase">SpO2 (%)</label>
              <input
                type="text"
                value={formData.oxygenSat}
                onChange={(e) => setFormData({ ...formData, oxygenSat: e.target.value })}
                className="w-full p-2 bg-slate-50 border rounded-lg text-xs font-bold font-mono text-slate-800 mt-1"
              />
            </div>
          </div>
        </div>

        {/* Diagnosis & Clinical Notes */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Chief Complaint</label>
              <textarea
                required
                rows={2}
                value={formData.chiefComplaint}
                onChange={(e) => setFormData({ ...formData, chiefComplaint: e.target.value })}
                placeholder="e.g. Severe headache, high fever for 3 days"
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-medium"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Clinical Symptoms</label>
              <textarea
                rows={2}
                value={formData.symptoms}
                onChange={(e) => setFormData({ ...formData, symptoms: e.target.value })}
                placeholder="Associated symptoms..."
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-medium"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Diagnosis</label>
              <textarea
                required
                rows={2}
                value={formData.diagnosis}
                onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                placeholder="Final or working clinical diagnosis"
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-sky-900"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Treatment Plan</label>
              <textarea
                rows={2}
                value={formData.treatmentPlan}
                onChange={(e) => setFormData({ ...formData, treatmentPlan: e.target.value })}
                placeholder="Lifestyle advice, dietary restriction, follow up instructions"
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-medium"
              />
            </div>
          </div>
        </div>

        {/* Digital Prescription Items Creator */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Pill className="w-4 h-4 text-amber-600" /> Digital Prescription Generator
            </h3>
            <button
              type="button"
              onClick={addPrescriptionItem}
              className="flex items-center gap-1 px-3 py-1.5 bg-amber-50 text-amber-700 font-bold rounded-xl border border-amber-200 text-xs"
            >
              <Plus className="w-3.5 h-3.5" /> Add Medicine
            </button>
          </div>

          <div className="space-y-3">
            {prescriptionItems.map((item, idx) => (
              <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-1 sm:grid-cols-5 gap-2 items-center text-xs">
                <div className="sm:col-span-2">
                  <select
                    value={item.medicineId}
                    onChange={(e) => {
                      const updated = [...prescriptionItems];
                      updated[idx].medicineId = e.target.value;
                      setPrescriptionItems(updated);
                    }}
                    className="w-full p-2 bg-white border rounded-lg font-semibold"
                  >
                    {medicines.map((m) => (
                      <option key={m.id} value={m.id}>{m.name} ({m.generic_name})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Dosage (e.g. 500mg)"
                    value={item.dosage}
                    onChange={(e) => {
                      const updated = [...prescriptionItems];
                      updated[idx].dosage = e.target.value;
                      setPrescriptionItems(updated);
                    }}
                    className="w-full p-2 bg-white border rounded-lg"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Frequency"
                    value={item.frequency}
                    onChange={(e) => {
                      const updated = [...prescriptionItems];
                      updated[idx].frequency = e.target.value;
                      setPrescriptionItems(updated);
                    }}
                    className="w-full p-2 bg-white border rounded-lg"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => {
                      const updated = [...prescriptionItems];
                      updated[idx].quantity = parseInt(e.target.value, 10) || 1;
                      setPrescriptionItems(updated);
                    }}
                    className="w-20 p-2 bg-white border rounded-lg"
                  />
                  <button type="button" onClick={() => removePrescriptionItem(idx)} className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Laboratory Test Orders */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <FlaskConical className="w-4 h-4 text-purple-600" /> Laboratory Investigation Requisitions
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {labTests.map((test) => {
              const isSelected = selectedLabTests.includes(test.id);
              return (
                <button
                  key={test.id}
                  type="button"
                  onClick={() => toggleLabTest(test.id)}
                  className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
                    isSelected ? 'bg-purple-50 border-purple-300 text-purple-800 shadow-xs' : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  <p className="font-bold">{test.name}</p>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">LKR {parseFloat(test.price).toLocaleString()}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm rounded-xl shadow-lg shadow-sky-600/20 transition-all flex items-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" /> Save Consultation & Issue Requisitions
          </button>
        </div>
      </form>
    </div>
  );
};
