import React from 'react';
import { Bed, UserCheck, Sparkles, AlertCircle, ShieldAlert } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

interface BedItem {
  id: string;
  bed_number: string;
  status: 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'CLEANING' | 'MAINTENANCE';
}

interface RoomItem {
  id: string;
  room_number: string;
  room_type: string;
  charge_per_day: number;
  beds: BedItem[];
}

interface WardHierarchy {
  id: string;
  code: string;
  name: string;
  building: string;
  floor: string;
  ward_type: string;
  capacity: number;
  rooms: RoomItem[];
}

interface VisualBedGridProps {
  wards: WardHierarchy[];
  onBedClick?: (bed: BedItem, room: RoomItem, ward: WardHierarchy) => void;
}

export const VisualBedGrid: React.FC<VisualBedGridProps> = ({ wards, onBedClick }) => {
  const getBedStatusStyle = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return 'bg-emerald-50 border-emerald-300 text-emerald-700 hover:bg-emerald-100/80';
      case 'OCCUPIED':
        return 'bg-sky-50 border-sky-300 text-sky-700 hover:bg-sky-100/80';
      case 'CLEANING':
        return 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100/80';
      case 'RESERVED':
        return 'bg-purple-50 border-purple-300 text-purple-700 hover:bg-purple-100/80';
      default:
        return 'bg-slate-50 border-slate-300 text-slate-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'AVAILABLE':
        return <Sparkles className="w-3.5 h-3.5 text-emerald-600" />;
      case 'OCCUPIED':
        return <UserCheck className="w-3.5 h-3.5 text-sky-600" />;
      case 'CLEANING':
        return <AlertCircle className="w-3.5 h-3.5 text-amber-600" />;
      default:
        return <Bed className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 p-3.5 bg-white rounded-xl border border-slate-200 text-xs font-semibold text-slate-600">
        <span className="text-slate-400 font-bold uppercase tracking-wider">Status Legend:</span>
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-emerald-500"></span> Available</div>
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-sky-500"></span> Occupied</div>
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-amber-500"></span> Cleaning</div>
        <div className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-purple-500"></span> Reserved</div>
      </div>

      {wards.map((ward) => (
        <div key={ward.id} className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-800">{ward.name}</h3>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-200 font-mono text-slate-700">{ward.code}</span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {ward.building} | {ward.floor} | Type: {ward.ward_type}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500">Ward Capacity</span>
              <p className="text-sm font-bold text-slate-800">{ward.capacity} Beds</p>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ward.rooms?.map((room) => (
              <div key={room.id} className="border border-slate-100 rounded-xl p-4 bg-slate-50/30">
                <div className="flex items-center justify-between mb-3 border-b border-slate-200/50 pb-2">
                  <div>
                    <span className="text-xs font-bold text-slate-700 font-mono">{room.room_number}</span>
                    <span className="text-[10px] ml-2 text-slate-500 uppercase">{room.room_type}</span>
                  </div>
                  <span className="text-xs font-semibold text-emerald-700">LKR {parseFloat(room.charge_per_day.toString()).toLocaleString()}/day</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {room.beds?.map((bed) => (
                    <button
                      key={bed.id}
                      onClick={() => onBedClick && onBedClick(bed, room, ward)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${getBedStatusStyle(bed.status)}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold font-mono">{bed.bed_number.split('-').pop()}</span>
                        {getStatusIcon(bed.status)}
                      </div>
                      <p className="text-[10px] font-semibold uppercase mt-1 tracking-wider">{bed.status}</p>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
