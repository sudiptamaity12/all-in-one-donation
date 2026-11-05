import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import ProtectedRoute from './components/ProtectedRoute';
import AdminProtectedRoute from './components/AdminProtectedRoute';
import { AuthProvider } from './context/AuthProvider';
import Loader from './components/Loader';
import About from './pages/About';
import NGOSupport from './pages/NGOSupport';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';

// Lazy load non-critical routes for better initial page loading times
const Login = lazy(() => import('./pages/Login'));
const DonorLogin = lazy(() => import('./pages/DonorLogin'));
const NGOLogin = lazy(() => import('./pages/NGOLogin'));
const Register = lazy(() => import('./pages/Register'));
const DonorRegister = lazy(() => import('./pages/DonorRegister'));
const NGORegister = lazy(() => import('./pages/NGORegister'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const NGODashboard = lazy(() => import('./pages/NGODashboard'));
const CorporateDashboard = lazy(() => import('./pages/CorporateDashboard'));
const DonationCategory = lazy(() => import('./pages/DonationCategory'));
const MoneyDonation = lazy(() => import('./pages/MoneyDonation'));
const NGOVerificationForm = lazy(() => import('./pages/NGOVerificationForm'));
const AdminVerificationDashboard = lazy(() => import('./pages/AdminVerificationDashboard'));
const AdminMoneyDonations = lazy(() => import('./pages/admin/AdminMoneyDonations'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const AdminDashboardHome = lazy(() => import('./pages/admin/AdminDashboardHome'));
const AdminUserManagement = lazy(() => import('./pages/admin/AdminUserManagement'));
const AdminCampaignManagement = lazy(() => import('./pages/admin/AdminCampaignManagement'));
const AdminDonationManagement = lazy(() => import('./pages/admin/AdminDonationManagement'));
const AdminPaymentConfig = lazy(() => import('./pages/admin/AdminPaymentConfig'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const VerifyOTP = lazy(() => import('./pages/VerifyOTP'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));

// Blood Donation Components
const BloodDonation = lazy(() => import('./pages/BloodDonation'));
const NGOBloodRequests = lazy(() => import('./pages/NGOBloodRequests'));
const AdminBloodRequests = lazy(() => import('./pages/admin/AdminBloodRequests'));

// Donation Tracking Details
const DonationDetails = lazy(() => import('./pages/DonationDetails'));
const NGODonationDetails = lazy(() => import('./pages/NGODonationDetails'));
const AdminDonationDetails = lazy(() => import('./pages/admin/AdminDonationDetails'));

const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-100">
    <Loader size="large" />
  </div>
);

const MainLayoutWrapper = () => (
  <MainLayout>
    <Suspense fallback={<LoadingFallback />}>
      <Outlet />
    </Suspense>
  </MainLayout>
);

function App() {
  return (
    <AuthProvider>
      <Router
        future={{
          v7_startTransition: true,
          v7_relativeSplatpaths: true,
        }}
      >
        {/* Default SEO fallbacks */}
        <Helmet>
          <title>GiveHope | Connecting Donors with Verified NGOs</title>
          <meta name="description" content="GiveHope is a modern donation platform connecting generous donors with verified NGOs to share surplus food, medicine, clothing, and financial aid." />
          <meta name="keywords" content="donation, NGO, surplus food, donor, charity, medicine donation, social impact" />
          <meta property="og:title" content="GiveHope | Share Surplus, Feed Hope" />
          <meta property="og:description" content="A premium matching ecosystem connecting resource surplus to scarcity. Join GiveHope and make a difference." />
          <meta property="og:type" content="website" />
        </Helmet>
        
        <Routes>
          {/* Admin Routes (Uses separate AdminLayout) */}
          <Route path="/admin/login" element={
            <Suspense fallback={<LoadingFallback />}>
              <AdminLogin />
            </Suspense>
          } />
          
          <Route path="/admin" element={
            <AdminProtectedRoute>
              <Suspense fallback={<LoadingFallback />}>
                <AdminLayout />
              </Suspense>
            </AdminProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboardHome />} />
            <Route path="ngos" element={<AdminVerificationDashboard />} />
            <Route path="users" element={<AdminUserManagement />} />
            <Route path="campaigns" element={<AdminCampaignManagement />} />
            <Route path="donations" element={<AdminDonationManagement />} />
            <Route path="donations/:id" element={
              <Suspense fallback={<LoadingFallback />}>
                <AdminDonationDetails />
              </Suspense>
            } />
            <Route path="money-donations" element={
              <Suspense fallback={<LoadingFallback />}>
                <AdminMoneyDonations />
              </Suspense>
            } />
            <Route path="payment-config" element={
              <Suspense fallback={<LoadingFallback />}>
                <AdminPaymentConfig />
              </Suspense>
            } />
            <Route path="blood-requests" element={
              <Suspense fallback={<LoadingFallback />}>
                <AdminBloodRequests />
              </Suspense>
            } />
            <Route path="settings" element={
              <div className="p-8 bg-white rounded-2xl shadow-sm border border-slate-200 text-center">
                <h2 className="text-xl font-bold text-slate-800 mb-2">Platform Settings</h2>
                <p className="text-slate-500">Settings panel is coming soon.</p>
              </div>
            } />
          </Route>

          {/* Public & Protected Routes with MainLayout */}
          <Route element={<MainLayoutWrapper />}>
            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/ngo-support" element={<NGOSupport />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/login" element={<Login />} />
            <Route path="/donor-login" element={<DonorLogin />} />
            <Route path="/ngo-login" element={<NGOLogin />} />
            <Route path="/register" element={<Register />} />
            <Route path="/donor-register" element={<DonorRegister />} />
            <Route path="/ngo-register" element={<NGORegister />} />
            
            {/* Password Reset Routes */}
            <Route path="/forgot-password" element={
              <Suspense fallback={<LoadingFallback />}>
                <ForgotPassword />
              </Suspense>
            } />
            <Route path="/verify-otp" element={
              <Suspense fallback={<LoadingFallback />}>
                <VerifyOTP />
              </Suspense>
            } />
            <Route path="/reset-password" element={
              <Suspense fallback={<LoadingFallback />}>
                <ResetPassword />
              </Suspense>
            } />

            {/* Protected Donor Dashboard */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute allowedRoles={['donor']}>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
            
            <Route 
              path="/dashboard/donations/:id" 
              element={
                <ProtectedRoute allowedRoles={['donor']}>
                  <Suspense fallback={<LoadingFallback />}>
                    <DonationDetails />
                  </Suspense>
                </ProtectedRoute>
              } 
            />

            {/* Protected NGO Dashboard */}
            <Route 
              path="/ngo-dashboard" 
              element={
                <ProtectedRoute allowedRoles={['ngo']}>
                  <NGODashboard />
                </ProtectedRoute>
              } 
            />

            <Route 
              path="/ngo-dashboard/donations/:id" 
              element={
                <ProtectedRoute allowedRoles={['ngo']}>
                  <Suspense fallback={<LoadingFallback />}>
                    <NGODonationDetails />
                  </Suspense>
                </ProtectedRoute>
              } 
            />

            {/* Protected NGO Blood Requests */}
            <Route 
              path="/ngo/blood-requests" 
              element={
                <ProtectedRoute allowedRoles={['ngo']}>
                  <Suspense fallback={<LoadingFallback />}>
                    <NGOBloodRequests />
                  </Suspense>
                </ProtectedRoute>
              } 
            />

            {/* NGO Verification Page */}
            <Route 
              path="/ngo-verification" 
              element={
                <ProtectedRoute allowedRoles={['ngo']}>
                  <NGOVerificationForm />
                </ProtectedRoute>
              } 
            />
            
            {/* Protected Corporate Dashboard */}
            <Route 
              path="/corporate-dashboard" 
              element={
                <ProtectedRoute allowedRoles={['corporate']}>
                  <CorporateDashboard />
                </ProtectedRoute>
              } 
            />
            
            {/* Donation Category Pages */}
            <Route path="/donate/food" element={<DonationCategory category="FOOD" />} />
            <Route path="/donate/animal-food" element={<DonationCategory category="ANIMAL_FOOD" />} />
            <Route path="/donate/medicine" element={<DonationCategory category="MEDICINE" />} />
            <Route path="/donate/clothes" element={<DonationCategory category="CLOTHES" />} />
            <Route path="/donate/money" element={
              <Suspense fallback={<LoadingFallback />}>
                <MoneyDonation />
              </Suspense>
            } />
            <Route path="/donate/blood" element={
              <Suspense fallback={<LoadingFallback />}>
                <BloodDonation />
              </Suspense>
            } />
            <Route path="/donate/education" element={<DonationCategory category="EDUCATION" />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
