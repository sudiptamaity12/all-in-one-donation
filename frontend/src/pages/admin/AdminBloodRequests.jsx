import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Droplet, CheckCircle, XCircle, Clock, AlertTriangle, User as UserIcon } from 'lucide-react';
import api from '../../services/api';

const AdminBloodRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/blood-requests/');
      const data = res.data?.results !== undefined ? res.data.results : res.data;
      setRequests(data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch blood requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleVerify = async (id, status, remarks = '') => {
    try {
      await api.patch(`/admin/blood-requests/${id}/verify/`, {
        verification_status: status,
        verification_remarks: remarks
      });
      toast.success(`Request marked as ${status}`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to update request');
    }
  };

  const handleUpdateUrgency = async (id, urgency) => {
    try {
      await api.patch(`/admin/blood-requests/${id}/`, { urgency });
      toast.success(`Urgency updated to ${urgency}`);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to update urgency');
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Blood Requests Admin | GiveHope</title>
      </Helmet>
      
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h2 className="text-2xl font-bold flex items-center gap-2 mb-2 text-slate-800">
          <Droplet className="text-red-500" /> Manage Blood Requests
        </h2>
        <p className="text-slate-500 text-sm mb-6">Review, verify, and escalate NGO blood requests.</p>

        {loading ? (
          <div className="flex justify-center p-8"><Clock className="animate-spin text-red-500" /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead>
                <tr className="bg-slate-50 border-y border-slate-200 text-slate-600 text-xs uppercase tracking-wider">
                  <th className="p-4 font-bold">NGO</th>
                  <th className="p-4 font-bold">Blood Details</th>
                  <th className="p-4 font-bold">Hospital/Location</th>
                  <th className="p-4 font-bold">Urgency</th>
                  <th className="p-4 font-bold">Verification</th>
                  <th className="p-4 font-bold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map(req => (
                  <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="font-bold text-sm text-slate-800">{req.ngo_details?.username}</div>
                      <div className="text-xs text-slate-500">{new Date(req.created_at).toLocaleDateString()}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-red-100 text-red-600 font-bold flex items-center justify-center text-xs">{req.blood_group}</span>
                        <div className="text-sm font-semibold text-slate-700">{req.required_units} Units</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm font-semibold text-slate-800">{req.hospital_name}</div>
                      <div className="text-xs text-slate-500">{req.area}, {req.city}</div>
                    </td>
                    <td className="p-4">
                      <select 
                        className={`text-xs font-bold border rounded p-1 outline-none ${
                          req.urgency === 'EMERGENCY' ? 'bg-red-100 text-red-800 border-red-200' :
                          req.urgency === 'URGENT' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                          'bg-blue-100 text-blue-800 border-blue-200'
                        }`}
                        value={req.urgency}
                        onChange={(e) => handleUpdateUrgency(req.id, e.target.value)}
                      >
                        <option value="NORMAL">Normal</option>
                        <option value="URGENT">Urgent</option>
                        <option value="EMERGENCY">Emergency</option>
                      </select>
                    </td>
                    <td className="p-4">
                      {req.verification_status === 'PENDING' ? (
                        <span className="text-xs font-bold bg-amber-100 text-amber-800 px-2 py-1 rounded inline-flex items-center gap-1"><Clock size={12}/> Pending</span>
                      ) : req.verification_status === 'VERIFIED' ? (
                        <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2 py-1 rounded inline-flex items-center gap-1"><CheckCircle size={12}/> Verified</span>
                      ) : (
                        <span className="text-xs font-bold bg-slate-200 text-slate-700 px-2 py-1 rounded inline-flex items-center gap-1"><XCircle size={12}/> Rejected</span>
                      )}
                    </td>
                    <td className="p-4">
                      {req.verification_status === 'PENDING' && (
                        <div className="flex items-center justify-center gap-2">
                          <button onClick={() => handleVerify(req.id, 'VERIFIED')} className="p-1.5 bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100 border border-emerald-200 transition-colors" title="Verify Request">
                            <CheckCircle size={16} />
                          </button>
                          <button onClick={() => {
                            const reason = window.prompt("Rejection Reason:");
                            if(reason) handleVerify(req.id, 'REJECTED', reason);
                          }} className="p-1.5 bg-red-50 text-red-600 rounded hover:bg-red-100 border border-red-200 transition-colors" title="Reject Request">
                            <XCircle size={16} />
                          </button>
                        </div>
                      )}
                      {req.verification_status === 'VERIFIED' && (
                         <div className="text-center text-xs text-slate-400">Verified</div>
                      )}
                      {req.verification_status === 'REJECTED' && (
                         <div className="text-center text-xs text-slate-400">Rejected</div>
                      )}
                    </td>
                  </tr>
                ))}
                
                {requests.length === 0 && (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-slate-500">
                      No blood requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminBloodRequests;
