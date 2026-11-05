import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, HeartHandshake, DollarSign, Settings, LogOut, FileText, Droplet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AdminLayout = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully.');
    navigate('/admin/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'NGO Verification', path: '/admin/ngos', icon: FileText },
    { name: 'Users', path: '/admin/users', icon: Users },
    { name: 'Campaigns', path: '/admin/campaigns', icon: DollarSign },
    { name: 'Donations', path: '/admin/donations', icon: HeartHandshake },
    { name: 'Financial Donations', path: '/admin/money-donations', icon: DollarSign },
    { name: 'Blood Requests', path: '/admin/blood-requests', icon: Droplet },
    { name: 'Payment Settings', path: '/admin/payment-config', icon: Settings },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shrink-0">
        <div className="h-16 flex items-center px-6 bg-slate-950 border-b border-slate-800">
          <h1 className="text-xl font-extrabold text-white tracking-tight">GiveHope <span className="text-teal-400">Admin</span></h1>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) => 
                `flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${isActive ? 'bg-teal-500/10 text-teal-400' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`
              }
            >
              <item.icon size={20} />
              {item.name}
            </NavLink>
          ))}
        </nav>
        
        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3 text-slate-400 font-medium hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-slate-50 relative">
        <div className="h-16 bg-white border-b border-slate-200 flex items-center justify-end px-8 sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-3">
             <div className="w-9 h-9 rounded-full bg-teal-100 flex items-center justify-center text-teal-700 font-bold border border-teal-200">
               A
             </div>
             <span className="text-sm font-semibold text-slate-700">Administrator</span>
          </div>
        </div>
        <div className="p-8 pb-20">
           <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
