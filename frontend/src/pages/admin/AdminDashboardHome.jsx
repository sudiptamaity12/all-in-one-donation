import React, { useState, useEffect } from 'react';
import { Users, HeartHandshake, DollarSign, Building2, TrendingUp, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';

const StatCard = ({ title, value, icon: IconComponent, colorClass, delay }) => (
  <div 
    className={`bg-white rounded-2xl p-6 border border-slate-200 shadow-sm animate-fade-in flex items-center justify-between`}
    style={{ animationDelay: delay }}
  >
    <div>
      <p className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-1">{title}</p>
      <h3 className="text-3xl font-extrabold text-slate-800">{value}</h3>
    </div>
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClass}`}>
      {IconComponent && <IconComponent size={24} />}
    </div>
  </div>
);

const AdminDashboardHome = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/admin/stats/');
        setStats(res.data);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load dashboard statistics');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-100">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Dashboard Overview | GiveHope Admin</title>
      </Helmet>
      
      <div>
        <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Overview</h2>
        <p className="text-slate-500 mt-1">System-wide metrics and activities.</p>
      </div>

      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Users" value={stats.total_users} icon={Users} colorClass="bg-blue-50 text-blue-600" delay="0s" />
          <StatCard title="Total NGOs" value={stats.total_ngos} icon={Building2} colorClass="bg-emerald-50 text-emerald-600" delay="0.1s" />
          <StatCard title="Total Corporates" value={stats.total_corporates} icon={Building2} colorClass="bg-indigo-50 text-indigo-600" delay="0.2s" />
          <StatCard title="Total Campaigns" value={stats.total_campaigns} icon={TrendingUp} colorClass="bg-purple-50 text-purple-600" delay="0.3s" />
          
          <StatCard title="Total Donations" value={stats.total_donations} icon={HeartHandshake} colorClass="bg-rose-50 text-rose-600" delay="0.4s" />
          <StatCard title="Total Amount" value={`$${stats.total_amount || 0}`} icon={DollarSign} colorClass="bg-green-50 text-green-600" delay="0.5s" />
          <StatCard title="Pending NGOs" value={stats.pending_ngos} icon={AlertCircle} colorClass="bg-amber-50 text-amber-600" delay="0.6s" />
        </div>
      )}

      {/* Placeholder for future charts or lists */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-75">
           <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-4 mb-4">Recent NGO Applications</h3>
           <p className="text-sm text-slate-500 italic">Navigate to NGO Verification to view pending applications.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm min-h-75">
           <h3 className="text-lg font-bold text-slate-800 border-b border-slate-100 pb-4 mb-4">Recent Platform Activity</h3>
           <p className="text-sm text-slate-500 italic">Activity stream will populate here.</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardHome;
