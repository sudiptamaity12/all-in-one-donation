import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, role, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-100">
        <Loader size="large" />
      </div>
    );
  }

  if (!isAuthenticated) {
    // Redirect to correct login page based on route
    const isRouteAdmin = location.pathname.startsWith('/admin');
    return <Navigate to={isRouteAdmin ? "/admin/login" : "/login"} state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // Redirect to correct dashboard based on their role
    if (role === 'admin') {
      return <Navigate to="/admin/dashboard" replace />;
    } else if (role === 'ngo') {
      return <Navigate to="/ngo-dashboard" replace />;
    } else if (role === 'corporate') {
      return <Navigate to="/corporate-dashboard" replace />;
    } else {
      return <Navigate to="/dashboard" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
