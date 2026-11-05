import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { Mail, Lock, Eye, EyeOff, Loader2, Shield, HeartHandshake, ArrowLeft } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { motion } from 'framer-motion'; // eslint-disable-line no-unused-vars

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

const AdminLogin = () => {
  const { login, isAuthenticated, role } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    if (isAuthenticated && role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, role, navigate]);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await api.post('/users/login/', data);
      console.log("Login Response:", res.data);

      const role = res.data.role;
      if (role !== 'admin') {
        toast.error('Access denied. You do not have administrator privileges.');
        setLoading(false);
        return;
      }
      
      login(res.data.access, res.data.refresh, { username: res.data.username }, role);
      
      toast.success('Welcome back, Admin!');
      navigate('/admin/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Invalid username or password.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#FFF8F2] selection:bg-[#FF6B6B] selection:text-white font-sans">
      <Helmet>
        <title>Admin Portal | GiveHope</title>
      </Helmet>
      
      {/* LEFT SIDE - BRANDING (Hidden on Mobile/Tablet) */}
      <div className="hidden lg:flex w-1/2 relative bg-linear-to-br from-[#FF6B6B] to-[#FF8E53] overflow-hidden items-center justify-center p-12">
        {/* Decorative Circles */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-white/10 blur-3xl"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 2, ease: "easeOut", delay: 0.2 }}
            className="absolute top-[60%] -right-[10%] w-[60%] h-[60%] rounded-full bg-[#55D6BE]/20 blur-3xl"
          />
        </div>

        <div className="relative z-10 w-full max-w-lg text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
          >
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg">
                <HeartHandshake className="text-[#FF6B6B]" size={28} />
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight">GiveHope</h1>
            </div>
            
            <h2 className="text-5xl font-bold mb-6 leading-tight">
              Empower <br/>
              <span className="text-white/90">Change Today.</span>
            </h2>
            
            <p className="text-lg text-white/80 mb-12 max-w-md leading-relaxed">
              Welcome to the secure administrative portal. Manage campaigns, oversee donations, and track the impact of our global community.
            </p>

            {/* Abstract UI representation */}
            <div className="relative bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-2xl">
               <div className="flex gap-4 mb-4">
                 <div className="w-12 h-12 rounded-full bg-white/20 animate-pulse"></div>
                 <div className="flex-1 space-y-2">
                   <div className="h-4 w-1/3 bg-white/20 rounded animate-pulse"></div>
                   <div className="h-3 w-1/2 bg-white/10 rounded animate-pulse"></div>
                 </div>
               </div>
               <div className="space-y-3">
                 <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full w-3/4 bg-[#55D6BE] rounded-full"></div>
                 </div>
                 <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full w-1/2 bg-white/40 rounded-full"></div>
                 </div>
               </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* RIGHT SIDE - LOGIN CARD */}
      <div className="flex-1 flex items-center justify-center p-6 relative">
        {/* Background Accents for right side */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none lg:hidden">
          <div className="absolute -top-[20%] -right-[20%] w-[70%] h-[70%] rounded-full bg-[#FF6B6B]/10 blur-3xl"></div>
          <div className="absolute bottom-[0%] -left-[20%] w-[60%] h-[60%] rounded-full bg-[#55D6BE]/10 blur-3xl"></div>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-105 relative z-10"
        >
          {/* Card */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-[0_8px_40px_-12px_rgba(0,0,0,0.1)] border border-white p-8 sm:p-10">
            
            {/* Header */}
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#FF6B6B]/10 mb-5 lg:hidden">
                <HeartHandshake className="text-[#FF6B6B]" size={28} />
              </div>
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 shadow-sm mb-5 lg:inline-flex">
                 <Shield className="text-[#1F2937]" size={28} strokeWidth={1.5} />
              </div>
              <h2 className="text-2xl font-bold text-[#1F2937] mb-2">Welcome Back</h2>
              <p className="text-[#1F2937]/60 text-sm">Please enter your admin credentials</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              
              {/* Username Field */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#1F2937]">Username</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#1F2937]/40 group-focus-within:text-[#FF6B6B] transition-colors">
                    <Mail size={18} />
                  </div>
                  <input 
                    type="text"
                    className={`w-full pl-11 pr-4 py-3 bg-white border ${errors.username ? 'border-red-300 focus:ring-red-100' : 'border-slate-200 focus:ring-[#FF6B6B]/20'} focus:border-[#FF6B6B] rounded-2xl outline-none transition-all shadow-sm focus:ring-4`}
                    placeholder="admin_user"
                    {...register('username')}
                  />
                </div>
                {errors.username && (
                  <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-red-500 text-xs font-medium pl-1">
                    {errors.username.message}
                  </motion.p>
                )}
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-[#1F2937]">Password</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-[#1F2937]/40 group-focus-within:text-[#FF6B6B] transition-colors">
                    <Lock size={18} />
                  </div>
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    className={`w-full pl-11 pr-12 py-3 bg-white border ${errors.password ? 'border-red-300 focus:ring-red-100' : 'border-slate-200 focus:ring-[#FF6B6B]/20'} focus:border-[#FF6B6B] rounded-2xl outline-none transition-all shadow-sm focus:ring-4`}
                    placeholder="••••••••"
                    {...register('password')}
                  />
                  <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#1F2937]/40 hover:text-[#1F2937] transition-colors focus:outline-none"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && (
                  <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className="text-red-500 text-xs font-medium pl-1">
                    {errors.password.message}
                  </motion.p>
                )}
              </div>

              {/* Options */}
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <div className="relative flex items-center">
                    <input type="checkbox" className="peer w-4 h-4 opacity-0 absolute" />
                    <div className="w-5 h-5 rounded border-2 border-slate-200 flex items-center justify-center peer-checked:bg-[#55D6BE] peer-checked:border-[#55D6BE] transition-colors">
                       <svg className="w-3 h-3 text-white opacity-0 peer-checked:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                         <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                       </svg>
                    </div>
                  </div>
                  <span className="text-sm text-[#1F2937]/70 font-medium group-hover:text-[#1F2937] transition-colors">Remember me</span>
                </label>
                <Link to="/forgot-password" className="text-sm font-semibold text-[#FF6B6B] hover:text-[#FF8E53] transition-colors focus:outline-none">
                  Forgot Password?
                </Link>
              </div>

              {/* Submit Button */}
              <motion.button 
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit" 
                disabled={loading}
                className="w-full bg-linear-to-r from-[#FF6B6B] to-[#FF8E53] hover:from-[#ff5959] hover:to-[#ff7b36] text-white font-bold py-3.5 px-4 rounded-2xl shadow-[0_8px_20px_-8px_rgba(255,107,107,0.5)] transition-all flex justify-center items-center gap-2 mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? <><Loader2 size={18} className="animate-spin" /> Authenticating...</> : 'Login to Dashboard'}
              </motion.button>
            </form>
          </div>

          {/* Back to Home */}
          <div className="mt-8 text-center">
            <button 
              onClick={() => navigate('/')} 
              className="inline-flex items-center gap-2 text-sm font-medium text-[#1F2937]/50 hover:text-[#1F2937] transition-colors bg-white/50 hover:bg-white px-4 py-2 rounded-full backdrop-blur-sm"
            >
              <ArrowLeft size={16} />
              Return to Website
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminLogin;
