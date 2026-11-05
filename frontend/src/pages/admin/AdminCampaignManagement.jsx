import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Helmet } from 'react-helmet-async';
import { Search, Trash2, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

const AdminCampaignManagement = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchCampaigns = React.useCallback(async () => {
    try {
      const res = await api.get(`/admin/campaigns/?search=${searchTerm}`);
      setCampaigns(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this campaign? This action cannot be undone.')) return;
    
    try {
      await api.delete(`/admin/campaigns/${id}/`);
      toast.success('Campaign deleted successfully');
      fetchCampaigns();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete campaign');
    }
  };

  return (
    <div className="space-y-6">
      <Helmet><title>Campaign Management | GiveHope Admin</title></Helmet>
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Campaign Management</h2>
          <p className="text-slate-500 mt-1">Monitor and manage all fundraising campaigns.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <input 
            type="text" 
            placeholder="Search campaigns..." 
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
                <th className="p-4 font-semibold">Campaign Title</th>
                <th className="p-4 font-semibold">Organizer (NGO)</th>
                <th className="p-4 font-semibold">Progress</th>
                <th className="p-4 font-semibold">Created On</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="5" className="p-8 text-center text-slate-500">Loading campaigns...</td></tr>
              ) : campaigns.length === 0 ? (
                <tr><td colSpan="5" className="p-8 text-center text-slate-500">No campaigns found.</td></tr>
              ) : (
                campaigns.map(camp => {
                  const percentage = Math.min(((Number(camp.raised_amount) || 0) / (Number(camp.goal_amount) || 1)) * 100, 100).toFixed(1);
                  return (
                    <tr key={camp.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-4">
                        <p className="font-bold text-slate-800 text-sm max-w-xs truncate" title={camp.title}>{camp.title}</p>
                      </td>
                      <td className="p-4">
                        <p className="text-sm font-semibold text-slate-700">{camp.ngo_details?.organization_name || camp.ngo_details?.username}</p>
                      </td>
                      <td className="p-4">
                         <div className="w-full max-w-30">
                           <div className="flex justify-between text-xs mb-1">
                             <span className="font-semibold text-emerald-600">${camp.raised_amount}</span>
                             <span className="text-slate-500">${camp.goal_amount}</span>
                           </div>
                           <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                             <div className="h-full bg-emerald-500" style={{ width: `${percentage}%`}}></div>
                           </div>
                         </div>
                      </td>
                      <td className="p-4 text-sm text-slate-600">{new Date(camp.created_at).toLocaleDateString()}</td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Link to={`/`} target="_blank" className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors" title="View on site">
                            <ExternalLink size={16} />
                          </Link>
                          <button onClick={() => handleDelete(camp.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Delete Campaign">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminCampaignManagement;
