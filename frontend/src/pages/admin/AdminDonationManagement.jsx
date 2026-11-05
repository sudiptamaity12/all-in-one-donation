import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Helmet } from 'react-helmet-async';
import { Search, Package, MapPin } from 'lucide-react';

const AdminDonationManagement = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchDonations = React.useCallback(async () => {
    try {
      const res = await api.get(`/admin/donations/?search=${searchTerm}`);
      setDonations(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load donations');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'AVAILABLE': return <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-md border border-emerald-200">Available</span>;
      case 'CLAIMED': return <span className="px-2.5 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-md border border-amber-200">Claimed</span>;
      case 'COMPLETED': return <span className="px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-md border border-blue-200">Completed</span>;
      default: return <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-md border border-slate-200">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      <Helmet><title>Donation Management | GiveHope Admin</title></Helmet>
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Donation Logs</h2>
          <p className="text-slate-500 mt-1">Track all platform donations globally.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <input 
            type="text" 
            placeholder="Search donations..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-100 focus:border-teal-400 outline-none transition-all shadow-sm"
          />
          <Search size={18} className="absolute left-3 top-2.5 text-slate-400" />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                <th className="p-4 font-semibold">Ref ID</th>
                <th className="p-4 font-semibold">Title / Item</th>
                <th className="p-4 font-semibold">Category</th>
                <th className="p-4 font-semibold">Donor</th>
                <th className="p-4 font-semibold">Status / Pickup</th>
                <th className="p-4 font-semibold">Date Posted</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="5" className="p-8 text-center text-slate-500">Loading donations...</td></tr>
              ) : donations.length === 0 ? (
                <tr><td colSpan="5" className="p-8 text-center text-slate-500">No donations found.</td></tr>
              ) : (
                donations.map(don => (
                  <tr key={don.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                        {don.reference_id}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600 shrink-0 mt-1">
                          <Package size={18} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm max-w-xs truncate">{don.title}</p>
                          <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">{don.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-600">{don.category}</span>
                    </td>
                    <td className="p-4">
                      <p className="text-sm font-semibold text-slate-700">{don.donor_name || don.donor_details?.username}</p>
                      {don.donor_address && (
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5"><MapPin size={10}/> {don.donor_address}</p>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex flex-col gap-1 items-start">
                        {getStatusBadge(don.status)}
                        {don.pickup_status && don.pickup_status !== 'NOT_REQUIRED' && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                            Pickup: {don.pickup_status}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4 text-sm text-slate-600">{new Date(don.created_at).toLocaleDateString()}</td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => window.location.href = `/admin/donations/${don.id}`}
                        className="text-xs font-bold text-teal-600 hover:text-teal-800 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-lg transition-colors border border-teal-200"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDonationManagement;
