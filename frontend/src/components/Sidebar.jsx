import React from 'react';
import { NavLink } from 'react-router-dom';
import { Activity, UtensilsCrossed, PawPrint, Pill, Shirt, Banknote, Droplets, Users, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => {
  const { isAuthenticated, role } = useAuth();

  if (!isAuthenticated) return null;

  const linkStyle = (isActive) => ({
    background: isActive ? 'rgba(232, 84, 78, 0.08)' : 'transparent',
    color: isActive ? 'var(--primary)' : 'var(--text-muted)',
    fontWeight: isActive ? 600 : 400,
  });

  return (
    <aside 
      className="w-64 hidden md:flex flex-col"
      style={{
        backgroundColor: 'var(--surface)',
        borderRight: '1px solid var(--border)',
        height: 'calc(100vh - 4rem)',
        boxShadow: '2px 0 12px rgba(0, 0, 0, 0.03)',
      }}
    >
      <div className="p-6">
        <h3 
          className="text-xs font-semibold uppercase tracking-wider mb-4"
          style={{ color: 'var(--text-muted)' }}
        >
          Dashboard
        </h3>
        <nav className="space-y-1">
          <NavLink 
            to={role === 'ngo' ? "/ngo-dashboard" : role === 'corporate' ? "/corporate-dashboard" : "/dashboard"} 
            className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors"
            style={({ isActive }) => linkStyle(isActive)}
          >
            <Activity size={18} />
            <span>Overview</span>
          </NavLink>
        </nav>

        {role !== 'ngo' && (
          <>
            <h3 
              className="text-xs font-semibold uppercase tracking-wider mb-3 mt-6"
              style={{ color: 'var(--text-muted)' }}
            >
              Donate
            </h3>
            <nav className="space-y-1">
              <NavLink to="/donate/food" className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors" style={({ isActive }) => linkStyle(isActive)}>
                <UtensilsCrossed size={18} /> <span>Food</span>
              </NavLink>
              <NavLink to="/donate/animal-food" className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors" style={({ isActive }) => linkStyle(isActive)}>
                <PawPrint size={18} /> <span>Animal Food</span>
              </NavLink>
              <NavLink to="/donate/medicine" className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors" style={({ isActive }) => linkStyle(isActive)}>
                <Pill size={18} /> <span>Medicine</span>
              </NavLink>
              <NavLink to="/donate/clothes" className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors" style={({ isActive }) => linkStyle(isActive)}>
                <Shirt size={18} /> <span>Clothes</span>
              </NavLink>
              <NavLink to="/donate/money" className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors" style={({ isActive }) => linkStyle(isActive)}>
                <Banknote size={18} /> <span>Money</span>
              </NavLink>
              <NavLink to="/donate/blood" className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors" style={({ isActive }) => linkStyle(isActive)}>
                <Droplets size={18} /> <span>Blood</span>
              </NavLink>
              <NavLink to="/donate/education" className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors" style={({ isActive }) => linkStyle(isActive)}>
                <Globe size={18} /> <span>Education</span>
              </NavLink>
            </nav>
          </>
        )}
      </div>
      
      <div 
        className="mt-auto p-6" 
        style={{ borderTop: '1px solid var(--border)' }}
      >
        <NavLink 
          to={role === 'ngo' ? "/ngo-verification" : "/profile"} 
          className="flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors"
          style={({ isActive }) => linkStyle(isActive)}
        >
          <Users size={18} />
          <span>Profile Settings</span>
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
