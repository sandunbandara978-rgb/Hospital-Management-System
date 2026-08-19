import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { StatusBadge } from '../../components/StatusBadge';
import { EmrTimeline } from '../../components/EmrTimeline';
import { PrintableReport } from '../../components/PrintableReport';
import { Modal } from '../../components/Modal';
import {
  User,
  Activity,
  Calendar,
  BedDouble,
  Pill,
  FlaskConical,
  Stethoscope,
  Receipt,
  FileText,
  Clock,
  ArrowLeft,
  PlusCircle,
  DoorOpen,
  Printer,
} from 'lucide-react';

export const PatientProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [timeline, setTimeline] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<string>('Overview');
  const [isLoading, setIsLoading] = useState(true);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const [res, tRes] = await Promise.all([
          api.get(`/patients/${id}`),
          api.get(`/emr/patient/${id}/timeline`),
        ]);
        if (res.data.success) setData(res.data.data);
        if (tRes.data.success) setTimeline(tRes.data.data);
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    if (id) fetchDetails();
  }, [id]);

  if (isLoading) return <div className="p-8 text-center text-slate-500 text-sm">Loading Patient Profile...</div>;
  if (!data) return <div className="p-8 text-center text-slate-500 text-sm">Patient Record Not Found</div>;

  const { patient, medicalHistory, insurance, appointments, admissions, consultations, prescriptions, laboratory, invoices } = data;

  const tabs = [
    'Overview',
    'Medical History',
    'Appointments',
    'Admissions',
    'Prescriptions',
    'Laboratory',
    'Diagnoses',
    'Treatments',
    'Billing',
    'Documents',
    'Timeline',
  ];

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/patients')}
            className="p-2.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-slate-900">{patient.full_name}</h1>
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200">
                {patient.patient_number}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Gender: <span className="font-semibold text-slate-700">{patient.gender}</span> | DOB:{' '}
              <span className="font-semibold text-slate-700">{new Date(patient.dob).toLocaleDateString()}</span> | Phone:{' '}
              <span className="font-mono font-semibold text-slate-700">{patient.phone}</span>
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => navigate('/appointments')}
            className="flex items-center gap-1.5 px-3 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
          >
            <Calendar className="w-3.5 h-3.5" /> Book Appointment
          </button>
          <button
            onClick={() => navigate('/consultations')}
            className="flex items-center gap-1.5 px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
          >
            <Stethoscope className="w-3.5 h-3.5" /> Start Consultation
          </button>
          <button
            onClick={() => navigate('/admissions')}
            className="flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
          >
            <DoorOpen className="w-3.5 h-3.5" /> Admit Inpatient
          </button>
          <button
            onClick={() => setIsPrintModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" /> Print Profile
          </button>
        </div>
      </div>

      {/* 11 Tabs Selector */}
      <div className="flex items-center gap-1 overflow-x-auto p-1 bg-slate-200/60 rounded-2xl border border-slate-200">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all whitespace-nowrap ${
              activeTab === tab ? 'bg-white text-sky-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content Panels */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm min-h-[400px]">
        {activeTab === 'Overview' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">Demographic Information</h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div><span className="text-slate-400">NIC / Passport:</span> <p className="font-semibold text-slate-800">{patient.nic_passport || 'N/A'}</p></div>
                <div><span className="text-slate-400">Email:</span> <p className="font-semibold text-slate-800">{patient.email || 'N/A'}</p></div>
                <div><span className="text-slate-400">Address:</span> <p className="font-semibold text-slate-800">{patient.address || 'N/A'}</p></div>
                <div><span className="text-slate-400">Emergency Contact:</span> <p className="font-semibold text-slate-800">{patient.emergency_contact_name || 'N/A'} ({patient.emergency_contact_phone || 'N/A'})</p></div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">Active Insurance Coverage</h3>
              {insurance.length === 0 ? (
                <p className="text-xs text-slate-400">No active insurance registered.</p>
              ) : (
                insurance.map((ins: any) => (
                  <div key={ins.id} className="p-4 rounded-2xl bg-sky-50/50 border border-sky-100 text-xs space-y-1">
                    <p className="font-bold text-sky-900">{ins.provider_name}</p>
                    <p className="text-slate-600">Policy: <span className="font-mono">{ins.policy_number}</span></p>
                    <p className="text-slate-600">Coverage Limit: <span className="font-bold text-emerald-700">LKR {parseFloat(ins.coverage_amount).toLocaleString()}</span></p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'Medical History' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Diagnosed Conditions & Pre-existing Illnesses</h3>
            <div className="divide-y divide-slate-100 text-xs">
              {medicalHistory.map((h: any) => (
                <div key={h.id} className="py-3 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-800">{h.condition_name}</p>
                    <p className="text-slate-500 mt-0.5">{h.notes}</p>
                  </div>
                  <StatusBadge status={h.status} />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Appointments' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Patient Appointments History</h3>
            <div className="space-y-2 text-xs">
              {appointments.map((a: any) => (
                <div key={a.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-900">{a.doctor_name} ({a.department_name})</p>
                    <p className="text-slate-500 mt-0.5">{new Date(a.appointment_date).toLocaleString()} | Reason: {a.reason}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Admissions' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Inpatient Admission Records</h3>
            <div className="space-y-2 text-xs">
              {admissions.map((adm: any) => (
                <div key={adm.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-900">Ward: {adm.ward_name} (Room {adm.room_number} / Bed {adm.bed_number})</p>
                    <p className="text-slate-500 mt-0.5">Admitted: {new Date(adm.admission_date).toLocaleString()} | Attending: {adm.doctor_name}</p>
                  </div>
                  <StatusBadge status={adm.status} />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Prescriptions' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Issued Prescriptions</h3>
            <div className="space-y-3 text-xs">
              {prescriptions.map((rx: any) => (
                <div key={rx.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-mono font-bold text-sky-700">{rx.prescription_number}</span>
                    <StatusBadge status={rx.status} />
                  </div>
                  <p className="text-slate-600 font-medium">Prescribed by {rx.doctor_name}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Laboratory' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Laboratory Requests & Test Results</h3>
            <div className="space-y-3 text-xs">
              {laboratory.map((lab: any) => (
                <div key={lab.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-mono font-bold text-sky-700">{lab.request_number}</span>
                    <StatusBadge status={lab.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Billing' && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800">Invoices & Payment History</h3>
            <div className="space-y-2 text-xs">
              {invoices.map((inv: any) => (
                <div key={inv.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                  <div>
                    <p className="font-mono font-bold text-slate-900">{inv.invoice_number}</p>
                    <p className="text-slate-500">Amount: LKR {parseFloat(inv.net_amount).toLocaleString()} | Paid: LKR {parseFloat(inv.paid_amount).toLocaleString()}</p>
                  </div>
                  <StatusBadge status={inv.status} />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'Timeline' && <EmrTimeline events={timeline} />}
      </div>

      {/* Printable Patient Medical Summary Modal */}
      <Modal isOpen={isPrintModalOpen} onClose={() => setIsPrintModalOpen(false)} title="Printable Patient Medical Summary" maxWidth="4xl">
        <PrintableReport title={`PATIENT COMPREHENSIVE MEDICAL SUMMARY: ${patient.patient_number}`}>
          <div className="space-y-6 text-xs">
            <div className="grid grid-cols-2 gap-4 border-b pb-4">
              <div><span className="text-slate-400">Patient Full Name:</span><p className="font-bold text-slate-900 text-sm">{patient.full_name}</p></div>
              <div><span className="text-slate-400">Gender / Age:</span><p className="font-bold text-slate-900">{patient.gender} ({new Date().getFullYear() - new Date(patient.dob).getFullYear()} Yrs)</p></div>
              <div><span className="text-slate-400">Blood Group:</span><p className="font-bold text-rose-700">{patient.blood_group || 'O+'}</p></div>
              <div><span className="text-slate-400">Allergies:</span><p className="font-bold text-amber-700">{patient.allergies || 'None Reported'}</p></div>
            </div>

            <div>
              <h4 className="font-bold text-slate-800 uppercase mb-2">Pre-existing Medical Conditions</h4>
              <div className="space-y-1">
                {medicalHistory.map((h: any) => (
                  <div key={h.id} className="p-2 rounded bg-slate-50 flex justify-between">
                    <span className="font-bold">{h.condition_name}</span>
                    <span className="font-mono text-slate-500">{h.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </PrintableReport>
      </Modal>
    </div>
  );
};
