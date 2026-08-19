import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { ShieldAlert, Search, Filter } from 'lucide-react';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/audit-logs?page=${page}&limit=20`);
      if (res.data.success) {
        setLogs(res.data.data);
        if (res.data.meta) setTotalPages(res.data.meta.pages || 1);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">System Audit Trail Logs</h1>
          <p className="text-xs text-slate-500">Administrator-only security activity logger (User, Action, Module, Timestamp, IP Address)</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase">
            <tr>
              <th className="p-4">Timestamp</th>
              <th className="p-4">User Email</th>
              <th className="p-4">Module</th>
              <th className="p-4">Action</th>
              <th className="p-4">Description</th>
              <th className="p-4">IP Address</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {isLoading ? (
              <tr><td colSpan={6} className="p-8 text-center text-slate-400">Loading system audit logs...</td></tr>
            ) : logs.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-slate-400">No audit logs found.</td></tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="p-4 font-mono text-slate-500">{new Date(log.created_at).toLocaleString()}</td>
                  <td className="p-4 font-bold text-slate-900">{log.user_email || 'ANONYMOUS'}</td>
                  <td className="p-4 font-bold text-purple-700">{log.module}</td>
                  <td className="p-4 font-mono font-bold text-sky-700">{log.action}</td>
                  <td className="p-4 text-slate-600">{log.description}</td>
                  <td className="p-4 font-mono text-slate-400">{log.ip_address}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
