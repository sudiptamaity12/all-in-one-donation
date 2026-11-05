import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Helmet } from 'react-helmet-async';
import { Search, ShieldAlert, CheckCircle, Trash2, User } from 'lucide-react';

const AdminUserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchUsers = React.useCallback(async () => {
    try {
      const res = await api.get(`/admin/users/?search=${searchTerm}`);
      setUsers(Array.isArray(res.data) ? res.data : res.data?.results || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [searchTerm]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleAction = async (userId, action) => {
    if (action === 'delete' && !window.confirm('Are you sure you want to delete this user?')) return;
    
    try {
      if (action === 'delete') {
        await api.delete(`/admin/users/${userId}/`);
        toast.success('User deleted successfully');
      } else {
        await api.patch(`/admin/users/${userId}/`, { action });
        toast.success(`User ${action}d successfully`);
      }
      fetchUsers();
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.detail || 'Action failed');
    }
  };

  const getRoleBadge = (user) => {
    if (user.is_superuser || user.is_staff) return <span className="px-2.5 py-1 bg-purple-100 text-purple-700 text-xs font-bold rounded-md">Admin</span>;
    if (user.is_ngo) return <span className="px-2.5 py-1 bg-teal-100 text-teal-700 text-xs font-bold rounded-md">NGO</span>;
    if (user.is_corporate) return <span className="px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-bold rounded-md">Corporate</span>;
    return <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-md">Donor</span>;
  };

  return (
    <div className="space-y-6">
      <Helmet><title>User Management | GiveHope Admin</title></Helmet>
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">User Management</h2>
          <p className="text-slate-500 mt-1">Manage and moderate platform users.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <input 
            type="text" 
            placeholder="Search users..." 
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
                <th className="p-4 font-semibold">User</th>
                <th className="p-4 font-semibold">Role</th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold">Joined Date</th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="5" className="p-8 text-center text-slate-500">Loading users...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan="5" className="p-8 text-center text-slate-500">No users found.</td></tr>
              ) : (
                users.map(user => (
                  <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 shrink-0">
                          <User size={18} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-sm">{user.username}</p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">{getRoleBadge(user)}</td>
                    <td className="p-4">
                      {user.is_active ? (
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600"><CheckCircle size={14}/> Active</span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs font-semibold text-red-600"><ShieldAlert size={14}/> Suspended</span>
                      )}
                    </td>
                    <td className="p-4 text-sm text-slate-600">{new Date(user.date_joined).toLocaleDateString()}</td>
                    <td className="p-4 text-right">
                      <div className="flex justify-end gap-2">
                        {user.is_active ? (
                           <button onClick={() => handleAction(user.id, 'suspend')} className="px-3 py-1.5 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-md text-xs font-semibold transition-colors">Suspend</button>
                        ) : (
                           <button onClick={() => handleAction(user.id, 'activate')} className="px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-md text-xs font-semibold transition-colors">Activate</button>
                        )}
                        <button onClick={() => handleAction(user.id, 'delete')} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Delete User">
                          <Trash2 size={16} />
                        </button>
                      </div>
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

export default AdminUserManagement;
