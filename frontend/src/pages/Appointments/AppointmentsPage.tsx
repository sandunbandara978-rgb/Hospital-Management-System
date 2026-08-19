import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { Calendar as CalendarIcon, Table, PlusCircle, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';

export const AppointmentsPage: React.FC = () => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [viewMode, setViewMode] = useState<'table' | 'calendar'>('table');
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    patientId: '',
    doctorId: '',
    departmentId: '',
    appointmentDate: '',
    priority: 'NORMAL',
    reason: '',
  });

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [aRes, pRes, dRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/patients?limit=50'),
        api.get('/doctors'),
      ]);
      if (aRes.data.success) setAppointments(aRes.data.data);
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

  const handleDoctorChange = (doctorId: string) => {
    const doc = doctors.find((d) => d.id === doctorId);
    setFormData((prev) => ({
      ...prev,
      doctorId,
      departmentId: doc ? doc.department_id : prev.departmentId,
    }));
  };

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/appointments', formData);
      if (res.data && res.data.success) {
        setIsModalOpen(false);
        setFormData({
          patientId: '',
          doctorId: '',
          departmentId: '',
          appointmentDate: '',
          priority: 'NORMAL',
          reason: '',
        });
        await fetchData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Double booking error: Doctor already has an appointment in this slot.');
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      await fetchData();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Appointment Scheduling Desk</h1>
          <p className="text-xs text-slate-500">Book consultations, prevent double-booking, check-in & status history</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex p-1 bg-slate-200/60 rounded-xl border border-slate-200 text-xs">
            <button
              onClick={() => setViewMode('table')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all ${
                viewMode === 'table' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Table className="w-3.5 h-3.5" /> Table View
            </button>
            <button
              onClick={() => setViewMode('calendar')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold transition-all ${
                viewMode === 'calendar' ? 'bg-white text-slate-800 shadow-xs' : 'text-slate-600'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" /> Calendar View
            </button>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-sm"
          >
            <PlusCircle className="w-4 h-4" /> Book Appointment
          </button>
        </div>
      </div>

      {/* Table View */}
      {viewMode === 'table' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase">
              <tr>
                <th className="p-4">Appt No</th>
                <th className="p-4">Patient</th>
                <th className="p-4">Doctor & Dept</th>
                <th className="p-4">Date & Time</th>
                <th className="p-4">Priority</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">Loading appointments...</td>
                </tr>
              ) : appointments.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">No appointments booked.</td>
                </tr>
              ) : (
                appointments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4 font-mono font-bold text-sky-700">{a.appointment_number}</td>
                    <td className="p-4 font-semibold text-slate-900">{a.patient_name} ({a.patient_number})</td>
                    <td className="p-4">{a.doctor_name} ({a.department_name})</td>
                    <td className="p-4 font-mono">{new Date(a.appointment_date).toLocaleString()}</td>
                    <td className="p-4 font-bold text-amber-700">{a.priority}</td>
                    <td className="p-4"><StatusBadge status={a.status} /></td>
                    <td className="p-4 text-right space-x-2">
                      {a.status === 'SCHEDULED' && (
                        <button
                          onClick={() => handleStatusChange(a.id, 'CHECKED_IN')}
                          className="px-2.5 py-1 bg-emerald-50 text-emerald-700 font-bold rounded border border-emerald-200"
                        >
                          Check In
                        </button>
                      )}
                      {a.status !== 'CANCELLED' && a.status !== 'COMPLETED' && (
                        <button
                          onClick={() => handleStatusChange(a.id, 'CANCELLED')}
                          className="px-2.5 py-1 bg-rose-50 text-rose-700 font-bold rounded border border-rose-200"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm grid grid-cols-1 md:grid-cols-3 gap-4">
          {appointments.map((a) => (
            <div key={a.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="flex justify-between items-center mb-2">
                <span className="font-mono text-xs font-bold text-sky-700">{a.appointment_number}</span>
                <StatusBadge status={a.status} />
              </div>
              <h4 className="text-sm font-bold text-slate-800">{a.patient_name}</h4>
              <p className="text-xs text-slate-500 mt-1">Dr. {a.doctor_name} - {a.specialization || 'Cardiology'}</p>
              <p className="text-xs font-mono text-slate-600 mt-2 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-sky-600" /> {new Date(a.appointment_date).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Book New Appointment">
        <form onSubmit={handleBook} className="space-y-4">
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
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Select Doctor</label>
            <select
              required
              value={formData.doctorId}
              onChange={(e) => handleDoctorChange(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
            >
              <option value="">-- Choose Doctor --</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.full_name} ({d.specialization})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Appointment Date & Time</label>
              <input
                type="datetime-local"
                required
                value={formData.appointmentDate}
                onChange={(e) => setFormData({ ...formData, appointmentDate: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
              >
                <option value="NORMAL">NORMAL</option>
                <option value="URGENT">URGENT</option>
                <option value="VIP">VIP</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Reason for Visit</label>
            <textarea
              rows={2}
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-md">Confirm Appointment</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
