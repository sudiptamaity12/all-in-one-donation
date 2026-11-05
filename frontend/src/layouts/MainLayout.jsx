import React from 'react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import Footer from '../components/Footer';
import { useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const MainLayout = ({ children }) => {
  const location = useLocation();
  const { isBackendDown } = useAuth();
  const isHomePage = location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col font-sans" style={{ backgroundColor: 'var(--background)', color: 'var(--text)' }}>
      {/* Global Toast Notifications */}
      <Toaster position="top-right" reverseOrder={false} toastOptions={{ duration: 4000 }} />

      {/* Top Navigation */}
      <div className="sticky top-0 z-50">
        <Navbar />
      </div>

      {isBackendDown && (
        <div className="bg-linear-to-r from-red-600 to-red-500 text-white text-center py-2 px-4 text-xs md:text-sm font-semibold flex items-center justify-center gap-2 shadow-inner transition-all duration-300 animate-slide-down">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-100"></span>
          </span>
          <span>Backend Server Offline. Please start the server at <strong>http://127.0.0.1:8000</strong>.</span>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar (Hidden on small screens, shown for logged in users, hidden on Home Page) */}
        {!isHomePage && <Sidebar />}
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto flex flex-col scroll-smooth">
          <div className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
            {children}
          </div>
          
          {/* Footer attached to bottom of main scroll area */}
          <Footer />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
