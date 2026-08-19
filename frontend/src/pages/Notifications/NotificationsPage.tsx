import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { Bell, Check, Info } from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotifs = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/notifications');
      if (res.data.success) setNotifications(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifs();
  }, []);

  const handleMarkRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      fetchNotifs();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Hospital Notification Center</h1>
          <p className="text-xs text-slate-500">Real-time alerts for appointments, emergency triage, low stock & lab results</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 space-y-3">
        {isLoading ? (
          <p className="text-center py-8 text-slate-400 text-xs">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <p className="text-center py-8 text-slate-400 text-xs">No notifications in your inbox.</p>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-xl border flex items-center justify-between gap-4 transition-colors ${
                n.is_read ? 'bg-slate-50 border-slate-100 text-slate-600' : 'bg-sky-50/60 border-sky-200 text-slate-900 font-medium'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-white shadow-xs border border-slate-100">
                  <Bell className="w-4 h-4 text-sky-600" />
                </div>
                <div>
                  <h4 className="text-sm font-bold">{n.title}</h4>
                  <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                  <p className="text-[10px] text-slate-400 font-mono mt-1">{new Date(n.created_at).toLocaleString()}</p>
                </div>
              </div>

              {!n.is_read && (
                <button
                  onClick={() => handleMarkRead(n.id)}
                  className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1"
                >
                  <Check className="w-3.5 h-3.5" /> Mark Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
