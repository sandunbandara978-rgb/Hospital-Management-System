import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { EmrTimeline } from '../../components/EmrTimeline';
import { FileSpreadsheet, Search } from 'lucide-react';

export const EmrPage: React.FC = () => {
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  const [timeline, setTimeline] = useState<any[]>([]);
  const [filterType, setFilterType] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const res = await api.get('/patients?limit=50');
        if (res.data.success && res.data.data.length > 0) {
          setPatients(res.data.data);
          setSelectedPatientId(res.data.data[0].id);
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchPatients();
  }, []);

  useEffect(() => {
    const fetchTimeline = async () => {
      if (!selectedPatientId) return;
      setIsLoading(true);
      try {
        const url = `/emr/patient/${selectedPatientId}/timeline${filterType ? `?eventType=${filterType}` : ''}`;
        const res = await api.get(url);
        if (res.data.success) {
          setTimeline(res.data.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTimeline();
  }, [selectedPatientId, filterType]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Electronic Medical Records (EMR) Timeline</h1>
          <p className="text-xs text-slate-500">Centralized chronological health event timeline for patient traceability</p>
        </div>

        {/* Patient Selector */}
        <div className="flex items-center gap-3">
          <select
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-800 shadow-xs"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>{p.full_name} ({p.patient_number})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Event Filters */}
      <div className="flex items-center gap-2 overflow-x-auto p-1.5 bg-white rounded-2xl border border-slate-200/80 shadow-xs text-xs">
        {['', 'REGISTRATION', 'APPOINTMENT', 'CONSULTATION', 'PRESCRIPTION', 'LAB_RESULT', 'ADMISSION'].map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`px-3 py-1.5 rounded-xl font-semibold transition-all ${
              filterType === type ? 'bg-sky-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {type === '' ? 'All Events' : type.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Timeline Render */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm min-h-[400px]">
        {isLoading ? (
          <p className="text-center py-12 text-slate-400 text-xs">Fetching patient EMR events...</p>
        ) : timeline.length === 0 ? (
          <p className="text-center py-12 text-slate-400 text-xs">No medical events found for this filter.</p>
        ) : (
          <EmrTimeline events={timeline} />
        )}
      </div>
    </div>
  );
};
