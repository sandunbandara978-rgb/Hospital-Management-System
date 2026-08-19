import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { FlaskConical, CheckCircle2, AlertTriangle, Printer, Eye } from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { Modal } from '../../components/Modal';
import { PrintableReport } from '../../components/PrintableReport';

export const LaboratoryPage: React.FC = () => {
  const [requests, setRequests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedReq, setSelectedReq] = useState<any>(null);

  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  const [resultForm, setResultForm] = useState({
    resultId: '',
    resultValue: '',
    isAbnormal: false,
    remarks: '',
  });

  const fetchRequests = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/laboratory/requests');
      if (res.data.success) {
        setRequests(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleOpenResultEntry = (req: any, resultItem: any) => {
    setSelectedReq(req);
    setResultForm({
      resultId: resultItem.result_id,
      resultValue: resultItem.result_value === 'PENDING_PROCESSING' ? '' : resultItem.result_value,
      isAbnormal: resultItem.is_abnormal || false,
      remarks: resultItem.remarks || '',
    });
    setIsResultModalOpen(true);
  };

  const handleSaveResult = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/laboratory/results', resultForm);
      if (res.data.success) {
        setIsResultModalOpen(false);
        fetchRequests();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to submit lab result');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Laboratory Information System (LIS)</h1>
          <p className="text-xs text-slate-500">Lab test requests, sample collection, technician result entry & verified printable reports</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 font-bold uppercase">
            <tr>
              <th className="p-4">Req No</th>
              <th className="p-4">Patient</th>
              <th className="p-4">Ordering Doctor</th>
              <th className="p-4">Priority</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
            {isLoading ? (
              <tr><td colSpan={6} className="p-8 text-center text-slate-400">Loading lab requests...</td></tr>
            ) : requests.length === 0 ? (
              <tr><td colSpan={6} className="p-8 text-center text-slate-400">No lab requests found.</td></tr>
            ) : (
              requests.map((r) => (
                <React.Fragment key={r.id}>
                  <tr className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-4 font-mono font-bold text-purple-700">{r.request_number}</td>
                    <td className="p-4 font-semibold text-slate-900">{r.patient_name} ({r.patient_number})</td>
                    <td className="p-4">{r.doctor_name}</td>
                    <td className="p-4 font-bold text-purple-700">{r.priority}</td>
                    <td className="p-4"><StatusBadge status={r.status} /></td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => {
                          setSelectedReq(r);
                          setIsReportModalOpen(true);
                        }}
                        className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold rounded-lg border border-purple-200 transition-colors inline-flex items-center gap-1"
                      >
                        <Printer className="w-3.5 h-3.5" /> View / Print Report
                      </button>
                    </td>
                  </tr>

                  {/* Test items subrow */}
                  {r.test_results && r.test_results.length > 0 && (
                    <tr className="bg-slate-50/50">
                      <td colSpan={6} className="p-4 pl-12">
                        <div className="space-y-1 text-xs">
                          {r.test_results.map((tr: any) => (
                            <div key={tr.result_id} className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200">
                              <div>
                                <span className="font-bold text-slate-800">{tr.test_name}</span>
                                <span className="text-[10px] text-slate-400 ml-2 font-mono">Ref: {tr.reference_range} {tr.unit}</span>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className={`font-mono font-bold ${tr.is_abnormal ? 'text-rose-600' : 'text-slate-800'}`}>
                                  {tr.result_value} {tr.unit}
                                </span>
                                {tr.verified_by ? (
                                  <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                                    Verified by {tr.verified_by}
                                  </span>
                                ) : (
                                  <button
                                    onClick={() => handleOpenResultEntry(r, tr)}
                                    className="px-2.5 py-1 bg-sky-600 text-white font-bold rounded text-[10px]"
                                  >
                                    Enter Test Result
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Result Entry Modal */}
      <Modal isOpen={isResultModalOpen} onClose={() => setIsResultModalOpen(false)} title="Technician Result Entry & Verification">
        <form onSubmit={handleSaveResult} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Measured Result Value</label>
            <input
              type="text"
              required
              value={resultForm.resultValue}
              onChange={(e) => setResultForm({ ...resultForm, resultValue: e.target.value })}
              placeholder="e.g. 13.5 mg/dL or Clear"
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold font-mono"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="abnormal"
              checked={resultForm.isAbnormal}
              onChange={(e) => setResultForm({ ...resultForm, isAbnormal: e.target.checked })}
              className="w-4 h-4 text-rose-600 rounded"
            />
            <label htmlFor="abnormal" className="text-xs font-bold text-rose-700">Flag as Abnormal Value</label>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Technician Remarks</label>
            <textarea
              rows={2}
              value={resultForm.remarks}
              onChange={(e) => setResultForm({ ...resultForm, remarks: e.target.value })}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-medium"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <button type="button" onClick={() => setIsResultModalOpen(false)} className="px-4 py-2 bg-slate-100 text-slate-600 font-semibold text-xs rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-purple-600 text-white font-bold text-xs rounded-xl shadow-md">Verify & Save Result</button>
          </div>
        </form>
      </Modal>

      {/* Printable Report Modal */}
      <Modal isOpen={isReportModalOpen} onClose={() => setIsReportModalOpen(false)} title="Printable Laboratory Investigation Report" maxWidth="4xl">
        {selectedReq && (
          <PrintableReport title={`LABORATORY TEST REPORT: ${selectedReq.request_number}`}>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div><span className="text-slate-400">Patient Name:</span> <p className="font-bold text-slate-900">{selectedReq.patient_name}</p></div>
                <div><span className="text-slate-400">Patient ID:</span> <p className="font-bold font-mono">{selectedReq.patient_number}</p></div>
                <div><span className="text-slate-400">Ordering Doctor:</span> <p className="font-bold text-slate-900">{selectedReq.doctor_name}</p></div>
                <div><span className="text-slate-400">Request Priority:</span> <p className="font-bold text-purple-700">{selectedReq.priority}</p></div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b text-slate-500 font-bold uppercase">
                    <tr>
                      <th className="p-3">Investigation Name</th>
                      <th className="p-3">Result</th>
                      <th className="p-3">Reference Interval</th>
                      <th className="p-3">Units</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {selectedReq.test_results?.map((tr: any) => (
                      <tr key={tr.result_id}>
                        <td className="p-3 font-bold text-slate-800">{tr.test_name}</td>
                        <td className={`p-3 font-mono font-bold ${tr.is_abnormal ? 'text-rose-600' : 'text-slate-900'}`}>{tr.result_value}</td>
                        <td className="p-3 font-mono text-slate-500">{tr.reference_range}</td>
                        <td className="p-3 text-slate-500">{tr.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </PrintableReport>
        )}
      </Modal>
    </div>
  );
};
