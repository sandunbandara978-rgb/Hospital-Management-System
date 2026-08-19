import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { Stethoscope, Calendar, Clock, MapPin, DollarSign, PlusCircle } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { useNavigate } from 'react-router-dom';

export const DoctorsList: React.FC = () => {
  const [doctors, setDoctors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await api.get('/doctors');
        if (res.data.success) {
          setDoctors(res.data.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDoctors();
  }, []);

  if (isLoading) return <div className="p-8 text-center text-slate-500 text-sm">Loading Doctor Profiles...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Doctor Directory & Duty Roster</h1>
          <p className="text-xs text-slate-500">Consultant specialists, qualifications, consultation fees & schedules</p>
        </div>
        <button
          onClick={() => navigate('/appointments')}
          className="flex items-center gap-2 px-4 py-2.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors"
        >
          <PlusCircle className="w-4 h-4" /> Schedule Consultation
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {doctors.map((d) => (
          <div key={d.id} className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center font-bold text-lg">
                    <Stethoscope className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{d.full_name}</h3>
                    <p className="text-xs font-semibold text-purple-700">{d.specialization}</p>
                  </div>
                </div>
                <StatusBadge status={d.availability_status || 'AVAILABLE'} />
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <p><span className="text-slate-400">Department:</span> <span className="font-semibold text-slate-800">{d.department_name}</span></p>
                <p><span className="text-slate-400">Qualifications:</span> <span className="font-medium">{d.qualification}</span></p>
                <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-slate-400" /> {d.room_number || 'Consultation Room 101'}</p>
                <p className="flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 text-emerald-600" /> Fee: <span className="font-bold text-emerald-700">LKR {parseFloat(d.consultation_fee).toLocaleString()}</span></p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex gap-2">
              <button
                onClick={() => navigate('/appointments')}
                className="w-full py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold text-xs rounded-xl border border-purple-200 transition-colors flex items-center justify-center gap-1.5"
              >
                <Calendar className="w-3.5 h-3.5" /> Book Appointment
              </button>
              <button
                onClick={() => navigate('/consultations')}
                className="w-full py-2 bg-sky-50 hover:bg-sky-100 text-sky-700 font-bold text-xs rounded-xl border border-sky-200 transition-colors flex items-center justify-center gap-1.5"
              >
                <Stethoscope className="w-3.5 h-3.5" /> Start Consultation
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
