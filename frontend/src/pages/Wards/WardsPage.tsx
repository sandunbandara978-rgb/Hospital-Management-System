import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { VisualBedGrid } from '../../components/VisualBedGrid';
import { BedDouble } from 'lucide-react';
import { Modal } from '../../components/Modal';

export const WardsPage: React.FC = () => {
  const [wards, setWards] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedBed, setSelectedBed] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<string>('AVAILABLE');

  const fetchWards = async () => {
    try {
      const res = await api.get('/wards/hierarchy');
      if (res.data.success) {
        setWards(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWards();
  }, []);

  const handleBedClick = (bed: any, room: any, ward: any) => {
    setSelectedBed({ ...bed, room_number: room.room_number, ward_name: ward.name });
    setNewStatus(bed.status);
    setIsModalOpen(true);
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBed) return;
    try {
      await api.patch(`/wards/beds/${selectedBed.id}/status`, { status: newStatus });
      setIsModalOpen(false);
      fetchWards();
    } catch (e) {
      console.error(e);
    }
  };

  if (isLoading) return <div className="p-8 text-center text-slate-500 text-sm">Loading Visual Bed Matrix...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Ward & Visual Bed Management</h1>
          <p className="text-xs text-slate-500">Real-time bed occupancy status across Buildings, Floors, Wards & Rooms</p>
        </div>
      </div>

      <VisualBedGrid wards={wards} onBedClick={handleBedClick} />

      {/* Bed Status Toggle Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={`Bed ${selectedBed?.bed_number} Details`}>
        <form onSubmit={handleUpdateStatus} className="space-y-4">
          <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
            <p><span className="text-slate-400">Ward:</span> <span className="font-bold">{selectedBed?.ward_name}</span></p>
            <p><span className="text-slate-400">Room:</span> <span className="font-bold">{selectedBed?.room_number}</span></p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Update Bed Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
            >
              <option value="AVAILABLE">AVAILABLE (Clean & Ready)</option>
              <option value="OCCUPIED">OCCUPIED (Inpatient Admitted)</option>
              <option value="CLEANING">CLEANING (Sanitization In Progress)</option>
              <option value="RESERVED">RESERVED (Incoming Patient)</option>
              <option value="MAINTENANCE">MAINTENANCE (Repair)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-sky-600 text-white font-bold text-xs rounded-xl shadow-md">Update Bed Status</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
