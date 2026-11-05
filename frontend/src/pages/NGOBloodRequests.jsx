import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { PlusCircle, Clock, CheckCircle, XCircle, Droplet, MapPin, Activity, AlertCircle } from 'lucide-react';
import api from '../services/api';

const NGOBloodRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [responses, setResponses] = useState([]);
  const [responsesLoading, setResponsesLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  
  const [formData, setFormData] = useState({
    blood_group: 'A+',
    required_units: 1,
    hospital_name: '',
    hospital_address: '',
    city: '',
    area: '',
    required_by: '',
    urgency: 'NORMAL',
    description: '',
    contact_method: ''
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await api.get('/blood-requests/');
      const data = res.data?.results !== undefined ? res.data.results : res.data;
      setRequests(data);
    } catch (err) {
      console.error('Error fetching blood requests:', err);
      toast.error('Failed to load blood requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/blood-requests/', formData);
      toast.success('Blood request created successfully! Waiting for admin verification.');
      setShowForm(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create request');
    }
  };

  const getUrgencyBadge = (urgency) => {
    switch(urgency) {
      case 'NORMAL': return <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-bold">Normal</span>;
      case 'URGENT': return <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs font-bold">Urgent</span>;
      case 'EMERGENCY': return <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-bold animate-pulse">Emergency</span>;
      default: return null;
    }
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'PENDING': return <span className="bg-amber-100 text-amber-800 px-2 py-1 rounded text-xs font-bold">Pending Verification</span>;
      case 'VERIFIED': return <span className="bg-emerald-100 text-emerald-800 px-2 py-1 rounded text-xs font-bold">Verified</span>;
      case 'REJECTED': return <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs font-bold">Rejected</span>;
      default: return null;
    }
  };

  const handleViewResponses = async (requestId) => {
    setSelectedRequest(requestId);
    setResponsesLoading(true);
    try {
      const res = await api.get(`/blood-responses/?blood_request=${requestId}`);
      setResponses(res.data?.results !== undefined ? res.data.results : res.data);
    } catch (err) {
      toast.error('Failed to load responses.');
    } finally {
      setResponsesLoading(false);
    }
  };

  const handleUpdateResponseStatus = async (responseId, status) => {
    setActionLoading(responseId);
    try {
      await api.patch(`/blood-responses/${responseId}/update_status/`, { status });
      toast.success(`Response ${status.toLowerCase()} successfully!`);
      setResponses(responses.map(r => r.id === responseId ? { ...r, status } : r));
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to update status.');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-8 pb-12 slide-up">
      <Helmet>
        <title>Blood Requests | NGO Dashboard</title>
      </Helmet>
      
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-(--text) flex items-center gap-3">
            <Droplet className="text-red-600" size={32} /> Blood Requests
          </h1>
          <p className="text-(--text-muted) mt-1">Manage emergency and standard blood requests for patients.</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn btn-primary" style={{ background: '#DC2626', color: 'white' }}>
          {showForm ? 'Cancel' : <><PlusCircle size={18} className="mr-2"/> Create Request</>}
        </button>
      </div>

      {showForm && (
        <div className="glass p-6 rounded-2xl border border-red-200 bg-white">
          <h3 className="text-xl font-bold mb-4 text-red-700">New Blood Request</h3>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group mb-0">
              <label className="form-label font-bold">Blood Group</label>
              <select className="form-control" value={formData.blood_group} onChange={e => setFormData({...formData, blood_group: e.target.value})}>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
            <div className="form-group mb-0">
              <label className="form-label font-bold">Required Units</label>
              <input type="number" min="1" className="form-control" value={formData.required_units} onChange={e => setFormData({...formData, required_units: e.target.value})} required />
            </div>
            <div className="form-group mb-0">
              <label className="form-label font-bold">Hospital Name</label>
              <input type="text" className="form-control" value={formData.hospital_name} onChange={e => setFormData({...formData, hospital_name: e.target.value})} required />
            </div>
            <div className="form-group mb-0">
              <label className="form-label font-bold">Hospital Address</label>
              <input type="text" className="form-control" value={formData.hospital_address} onChange={e => setFormData({...formData, hospital_address: e.target.value})} required />
            </div>
            <div className="form-group mb-0">
              <label className="form-label font-bold">City</label>
              <input type="text" className="form-control" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} required />
            </div>
            <div className="form-group mb-0">
              <label className="form-label font-bold">Area</label>
              <input type="text" className="form-control" value={formData.area} onChange={e => setFormData({...formData, area: e.target.value})} required />
            </div>
            <div className="form-group mb-0">
              <label className="form-label font-bold">Required By</label>
              <input type="datetime-local" className="form-control" value={formData.required_by} onChange={e => setFormData({...formData, required_by: e.target.value})} required />
            </div>
            <div className="form-group mb-0">
              <label className="form-label font-bold">Urgency</label>
              <select className="form-control" value={formData.urgency} onChange={e => setFormData({...formData, urgency: e.target.value})}>
                <option value="NORMAL">Normal</option>
                <option value="URGENT">Urgent</option>
                <option value="EMERGENCY">Emergency</option>
              </select>
            </div>
            <div className="form-group mb-0 md:col-span-2">
              <label className="form-label font-bold">Description / Remarks</label>
              <textarea className="form-control" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} rows="2" />
            </div>
            <div className="col-span-full flex justify-end gap-3 mt-4">
              <button type="submit" className="btn btn-primary" style={{ background: '#DC2626' }}>Submit Request</button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-12"><Clock className="animate-spin text-red-500" size={32} /></div>
      ) : requests.length === 0 ? (
        <div className="glass p-12 text-center rounded-2xl">
          <AlertCircle size={48} className="mx-auto text-slate-300 mb-4" />
          <h3 className="text-xl font-bold text-slate-600 mb-2">No Blood Requests</h3>
          <p className="text-slate-500">You haven't created any blood requests yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {requests.map(req => (
            <div key={req.id} className="glass p-5 rounded-2xl border border-(--border) shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-3">
                  <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 font-extrabold text-lg">
                    {req.blood_group}
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    {getUrgencyBadge(req.urgency)}
                    {getStatusBadge(req.verification_status)}
                  </div>
                </div>
                <h4 className="font-bold text-lg mb-1">{req.required_units} Units</h4>
                <p className="text-sm text-slate-600 flex items-center gap-1.5 mb-1"><Activity size={14}/> {req.hospital_name}</p>
                <p className="text-sm text-slate-600 flex items-center gap-1.5 mb-3"><MapPin size={14}/> {req.area}, {req.city}</p>
                <div className="text-xs text-slate-500 bg-slate-50 p-2 rounded">
                  Required By: {new Date(req.required_by).toLocaleString()}
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-500">Status: {req.status}</span>
                <button onClick={() => handleViewResponses(req.id)} className="text-red-600 text-sm font-bold hover:underline cursor-pointer">View Responses</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Responses Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm slide-up">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Activity className="text-red-600" /> Donor Responses
              </h3>
              <button onClick={() => setSelectedRequest(null)} className="text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50">
              {responsesLoading ? (
                <div className="flex justify-center p-12"><Clock className="animate-spin text-red-500" size={32} /></div>
              ) : responses.length === 0 ? (
                <div className="text-center p-8 text-slate-500">
                  <AlertCircle size={40} className="mx-auto mb-3 text-slate-300" />
                  <p>No donor responses yet for this request.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {responses.map(resp => (
                    <div key={resp.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-lg text-slate-800">{resp.donor_details?.username || 'Anonymous'}</span>
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-red-100 text-red-700">{resp.blood_request_details?.blood_group}</span>
                        </div>
                        <p className="text-xs text-slate-500 mb-2">Responded on: {new Date(resp.responded_at).toLocaleString()}</p>
                        <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                          resp.status === 'PENDING' ? 'bg-amber-100 text-amber-800' :
                          resp.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-800' :
                          resp.status === 'DECLINED' ? 'bg-red-100 text-red-800' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {resp.status}
                        </span>
                      </div>
                      
                      {resp.status === 'PENDING' && (
                        <div className="flex gap-2 w-full sm:w-auto">
                          <button 
                            disabled={actionLoading === resp.id}
                            onClick={() => handleUpdateResponseStatus(resp.id, 'ACCEPTED')}
                            className="flex-1 sm:flex-none px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle size={16}/> Accept
                          </button>
                          <button 
                            disabled={actionLoading === resp.id}
                            onClick={() => handleUpdateResponseStatus(resp.id, 'DECLINED')}
                            className="flex-1 sm:flex-none px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <XCircle size={16}/> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NGOBloodRequests;
