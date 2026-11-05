import React, { useState, useEffect, useCallback } from 'react';
import { 
  ShieldCheck, CheckCircle, XCircle, AlertTriangle, Clock, Eye, 
  ChevronDown, ChevronUp, Users, FileText, Loader2, Search, ChevronLeft, ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';

const statusConfig = {
  PENDING: { color: 'amber', icon: Clock, label: 'Pending Review' },
  VERIFIED: { color: 'emerald', icon: CheckCircle, label: 'Verified' },
  REJECTED: { color: 'red', icon: XCircle, label: 'Rejected' },
  SUSPENDED: { color: 'slate', icon: AlertTriangle, label: 'Suspended' },
};

const AdminVerificationDashboard = () => {
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('PENDING');
  const [expandedId, setExpandedId] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);
  const [rejectionNotes, setRejectionNotes] = useState({});

  const [searchQuery, setSearchQuery] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchProfiles = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/users/admin/ngo-list/?status=${filterStatus}&search=${submittedSearch}&page=${page}`);
      if (res.data?.results !== undefined) {
        setProfiles(res.data.results);
        setTotalPages(Math.ceil(res.data.count / 10)); // DRF page size is 10
      } else {
        setProfiles(res.data || []);
        setTotalPages(1);
      }
    } catch {
      toast.error('Failed to load NGO profiles.');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, page, submittedSearch]);

  useEffect(() => {
    fetchProfiles();
  }, [fetchProfiles]);

  useEffect(() => {
    setPage(1);
  }, [filterStatus]);

  const handleAction = async (profileId, newStatus) => {
    console.log(`Action clicked: ${newStatus} for profile ${profileId}`);

    const note = (rejectionNotes[profileId] || '').trim();

    console.log('All rejection notes:', rejectionNotes);
    console.log('Current profile note:', note);

    if (newStatus === 'REJECTED' && !note) {
      toast.error('Please enter a rejection reason before rejecting.');
      return;
    }

    setActionLoading(profileId);

    try {
      const payload = {
        status: newStatus,
        rejection_reason: newStatus === 'REJECTED' ? note : null,
      };

      console.log('Outgoing payload:', payload);

      const response = await api.patch(`/users/admin/ngo-verify/${profileId}/`, payload);

      console.log('Server response:', response.data);
      
      toast.success(`NGO status updated to ${newStatus}.`);

      setRejectionNotes(prev => ({
        ...prev,
        [profileId]: '',
      }));

      setExpandedId(null);

      await fetchProfiles();
    } catch (err) {
      console.error('API error:', err);
      console.error('API response:', err.response?.data);

      toast.error(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Failed to update status.'
      );
    } finally {
      setActionLoading(null);
    }
  };

  const getDocumentUrl = (profileId, field) => {
    const token = localStorage.getItem('token');
    return `/users/ngo/document/${profileId}/${field}/?token=${token}`;
  };

  return (
    <div className="container py-10 slide-up" style={{ maxWidth: '960px', margin: '0 auto' }}>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-(--primary) rounded-2xl flex items-center justify-center shadow-md">
            <ShieldCheck size={26} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>NGO Verification Panel</h1>
            <p className="text-sm text-(--text-muted)">Review and manage NGO verification requests.</p>
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          {Object.entries(statusConfig).map(([key, cfg]) => {
            const Icon = cfg.icon;
            return (
              <button
                key={key}
                onClick={() => setFilterStatus(key)}
                className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1.5 transition-all cursor-pointer border
                  ${filterStatus === key 
                    ? `bg-${cfg.color}-100 text-${cfg.color}-800 border-${cfg.color}-200 shadow-sm` 
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
                style={filterStatus === key ? { 
                  backgroundColor: `var(--${cfg.color}-100, #f0f0f0)`, 
                  borderColor: `var(--${cfg.color}-200, #ccc)` 
                } : {}}
              >
                <Icon size={14} /> {cfg.label}
              </button>
            );
          })}
        </div>
        
        <form onSubmit={(e) => { e.preventDefault(); setPage(1); setSubmittedSearch(searchQuery); }} className="relative w-full md:w-72">
           <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
           <input 
             type="text"
             placeholder="Search by name, PAN, phone..."
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             className="w-full pl-9 pr-4 py-2 rounded-xl border border-(--border) bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all shadow-sm"
           />
        </form>
      </div>

      {/* Profile Cards */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-(--primary)" />
        </div>
      ) : profiles.length === 0 ? (
        <div className="glass rounded-3xl p-12 text-center border border-(--border)">
          <Users size={40} className="text-slate-300 mx-auto mb-4" />
          <p className="text-(--text-muted)">No NGO profiles with status "{filterStatus}".</p>
        </div>
      ) : (
        <div className="space-y-4">
          {profiles.map((profile) => {
            const cfg = statusConfig[profile.verification_status] || statusConfig.PENDING;
            const Icon = cfg.icon;
            const isExpanded = expandedId === profile.id;

            return (
              <div key={profile.id} className="glass rounded-2xl border border-(--border) overflow-hidden shadow-sm hover:shadow-md transition-all">
                {/* Summary Row */}
                <button
                  onClick={() => setExpandedId(isExpanded ? null : profile.id)}
                  className="w-full p-5 flex items-center justify-between cursor-pointer text-left hover:bg-black/2 transition-all"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 bg-${cfg.color}-100`} 
                         style={{ backgroundColor: cfg.color === 'amber' ? '#fef3c7' : cfg.color === 'emerald' ? '#d1fae5' : cfg.color === 'red' ? '#fee2e2' : '#f1f5f9' }}>
                      <Icon size={20} style={{ color: cfg.color === 'amber' ? '#d97706' : cfg.color === 'emerald' ? '#059669' : cfg.color === 'red' ? '#dc2626' : '#64748b' }} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-(--text) truncate">{profile.organization_name || profile.username || 'NGO'}</h3>
                      <p className="text-xs text-(--text-muted)">PAN: {profile.pan_number} · Auth Person: {profile.authorized_person_name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-(--text-muted)">
                      {profile.created_at ? new Date(profile.created_at).toLocaleDateString() : ''}
                    </span>
                    {isExpanded ? <ChevronUp size={18} className="text-slate-400" /> : <ChevronDown size={18} className="text-slate-400" />}
                  </div>
                </button>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="border-t border-(--border) p-6 space-y-5 bg-slate-50/30">
                    {/* Info Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div><span className="font-semibold text-slate-500">Phone:</span> <span className="text-(--text)">{profile.phone}</span></div>
                      <div><span className="font-semibold text-slate-500">Email:</span> <span className="text-(--text)">{profile.email || '—'}</span></div>
                      <div><span className="font-semibold text-slate-500">Reg. No:</span> <span className="text-(--text)">{profile.registration_number || '—'}</span></div>
                      <div><span className="font-semibold text-slate-500">Type:</span> <span className="text-(--text)">{profile.registration_type || '—'}</span></div>
                      <div><span className="font-semibold text-slate-500">GST No:</span> <span className="text-(--text)">{profile.gst_number || '—'}</span></div>
                      <div><span className="font-semibold text-slate-500">Auth. Person:</span> <span className="text-(--text)">{profile.authorized_person_name || '—'} ({profile.authorized_person_designation || '—'})</span></div>

                      <div className="sm:col-span-2"><span className="font-semibold text-slate-500">Address:</span> <span className="text-(--text)">{profile.address}, {profile.city}, {profile.state} - {profile.pin_code}</span></div>
                      <div className="sm:col-span-2"><span className="font-semibold text-slate-500">Description:</span> <span className="text-(--text)">{profile.description}</span></div>
                      {profile.official_website && <div className="sm:col-span-2"><span className="font-semibold text-slate-500">Website:</span> <a href={profile.official_website} target="_blank" rel="noreferrer" className="text-blue-600 underline">{profile.official_website}</a></div>}
                    </div>

                    {/* Documents */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                        <FileText size={14} /> Uploaded Documents
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { key: 'ngo_logo', label: 'NGO Logo' },
                          { key: 'registration_certificate', label: 'Reg. Certificate' },
                          { key: 'pan_document', label: 'PAN Document' },
                          { key: 'gst_certificate', label: 'GST Cert.' },
                          { key: 'certificate_80G', label: '80G Cert.' },
                          { key: 'certificate_12A', label: '12A Cert.' },
                        ].map(({ key, label }) => (
                          profile[key] ? (
                            <a
                              key={key}
                              href={`${api.defaults.baseURL}${getDocumentUrl(profile.id, key)}`}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 transition-all"
                            >
                              <Eye size={13} /> {label}
                            </a>
                          ) : null
                        ))}
                      </div>
                    </div>

                    {/* Admin Actions */}
                    {profile.verification_status !== 'VERIFIED' && (
                      <div className="space-y-3 pt-2">
                        <div>
                          <label className="block text-xs font-semibold text-slate-500 mb-1.5">Rejection / Review Notes</label>
                          <textarea
                            value={rejectionNotes[profile.id] ?? ''}
                            onChange={(e) => {
                                const value = e.target.value;
                                setRejectionNotes(prev => ({
                                    ...prev,
                                    [profile.id]: value,
                                }));
                            }}
                            placeholder="Enter reason for rejection (required if rejecting)..."
                            rows={3}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all resize-none"
                          />
                        </div>
                        <div className="flex flex-wrap gap-3">
                          <button
                            type="button"
                            onClick={() => handleAction(profile.id, 'VERIFIED')}
                            disabled={actionLoading === profile.id}
                            className="px-5 py-2 rounded-xl font-bold text-sm text-white bg-emerald-600 hover:bg-emerald-700 transition-all cursor-pointer shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                          >
                            <CheckCircle size={15} /> Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAction(profile.id, 'REJECTED')}
                            disabled={actionLoading === profile.id}
                            className="px-5 py-2 rounded-xl font-bold text-sm text-white bg-red-600 hover:bg-red-700 transition-all cursor-pointer shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                          >
                            <XCircle size={15} /> Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAction(profile.id, 'SUSPENDED')}
                            disabled={actionLoading === profile.id}
                            className="px-5 py-2 rounded-xl font-bold text-sm text-slate-700 bg-slate-200 hover:bg-slate-300 transition-all cursor-pointer shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                          >
                            <AlertTriangle size={15} /> Suspend
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Previous rejection reason */}
                    {profile.rejection_reason && (
                      <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm">
                        <p className="font-semibold text-red-800 mb-1">Previous Rejection Reason:</p>
                        <p className="text-red-700">{profile.rejection_reason}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && !loading && (
        <div className="flex items-center justify-between bg-white/70 backdrop-blur-sm border border-(--border) rounded-2xl px-6 py-4 mt-6 shadow-sm">
           <span className="text-sm text-slate-500 font-bold">Page {page} of {totalPages}</span>
           <div className="flex items-center gap-2">
              <button 
                disabled={page <= 1}
                onClick={() => setPage(p => p - 1)}
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-all cursor-pointer shadow-sm hover:shadow-md"
              ><ChevronLeft size={18}/></button>
              <button 
                disabled={page >= totalPages}
                onClick={() => setPage(p => p + 1)}
                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-all cursor-pointer shadow-sm hover:shadow-md"
              ><ChevronRight size={18}/></button>
           </div>
        </div>
      )}
    </div>
  );
};

export default AdminVerificationDashboard;
