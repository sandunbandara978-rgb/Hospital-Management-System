import React from 'react';
import { Calendar, User, Stethoscope, Pill, Activity, Bed, FileText, CheckCircle } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

export interface TimelineItem {
  id: string;
  eventType: 'REGISTRATION' | 'APPOINTMENT' | 'CONSULTATION' | 'PRESCRIPTION' | 'LAB_RESULT' | 'ADMISSION' | 'DISCHARGE' | 'INVOICE';
  eventDate: string;
  title: string;
  doctorName?: string;
  departmentName?: string;
  details: any;
}

interface EmrTimelineProps {
  events: TimelineItem[];
}

export const EmrTimeline: React.FC<EmrTimelineProps> = ({ events }) => {
  const getEventIcon = (type: string) => {
    switch (type) {
      case 'REGISTRATION':
        return <User className="w-4 h-4 text-sky-600" />;
      case 'APPOINTMENT':
        return <Calendar className="w-4 h-4 text-purple-600" />;
      case 'CONSULTATION':
        return <Stethoscope className="w-4 h-4 text-emerald-600" />;
      case 'PRESCRIPTION':
        return <Pill className="w-4 h-4 text-amber-600" />;
      case 'LAB_RESULT':
        return <Activity className="w-4 h-4 text-rose-600" />;
      case 'ADMISSION':
      case 'DISCHARGE':
        return <Bed className="w-4 h-4 text-indigo-600" />;
      default:
        return <FileText className="w-4 h-4 text-slate-600" />;
    }
  };

  return (
    <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
      {events.map((event) => (
        <div key={event.id} className="relative group">
          {/* Timeline Node Dot */}
          <div className="absolute -left-6 top-1 transform -translate-x-1/2 w-7 h-7 rounded-full bg-white border-2 border-slate-200 shadow-sm flex items-center justify-center group-hover:border-sky-500 transition-colors">
            {getEventIcon(event.eventType)}
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                {event.eventType.replace('_', ' ')}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {new Date(event.eventDate).toLocaleString('en-US', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </span>
            </div>

            <h4 className="text-sm font-bold text-slate-800 mt-2">{event.title}</h4>

            {event.doctorName && (
              <p className="text-xs text-slate-500 mt-0.5">
                Attending Physician: <span className="font-semibold text-slate-700">{event.doctorName}</span>
                {event.departmentName ? ` (${event.departmentName})` : ''}
              </p>
            )}

            {event.details && (
              <div className="mt-3 p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs text-slate-600 font-mono">
                <pre className="whitespace-pre-wrap font-sans text-xs">{JSON.stringify(event.details, null, 2)}</pre>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};
