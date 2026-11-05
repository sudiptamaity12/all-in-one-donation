import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, ArrowRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const loginSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters').max(30, 'Username must be under 30 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const NGOLogin = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' }
  });

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await api.post('/users/login/', data);
      
      // Verify role to prevent incorrect dashboard access
      if (res.data.role === 'donor') {
        toast.error('This account is registered as a regular donor. Please use the Donor Login page.');
        setLoading(false);
        return;
      }
      
      // Successful login
      login(res.data.access, res.data.refresh, { username: res.data.username }, res.data.role || 'ngo');
      toast.success(`Welcome back, ${res.data.username}! 👋`);
      if (res.data.role === 'admin') {
        navigate('/admin/ngo-verification');
      } else if (res.data.role === 'ngo' && ['NOT_SUBMITTED', 'PENDING', 'REJECTED'].includes(res.data.ngo_status)) {
        navigate('/ngo-verification');
      } else {
        navigate('/ngo-dashboard');
      }
    } catch (err) {
      console.error("Login Error:", err);
      if (err.code === 'ERR_NETWORK') {
        toast.error('Cannot reach the server. Please ensure the backend is running.');
      } else {
        toast.error(err.response?.data?.detail || 'Invalid username or password');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="auth-container glass slide-up" style={{ maxWidth: '440px' }}>
        {/* Accent bar */}
        <div style={{
          height: '4px', borderRadius: '4px 4px 0 0',
          background: 'linear-gradient(90deg, #2DD4BF, #06B6D4)',
          marginBottom: '2rem', marginTop: '-2rem', marginLeft: '-2rem', marginRight: '-2rem',
          width: 'calc(100% + 4rem)'
        }} />

        <div style={{ 
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          background: 'rgba(13, 148, 136, 0.08)', borderRadius: '16px', padding: '1rem',
          marginBottom: '1.5rem', border: '1px solid rgba(13, 148, 136, 0.12)'
        }}>
          <Building2 size={32} style={{ color: '#0D9488' }} />
        </div>

        <h2 style={{ fontSize: '1.8rem', marginBottom: '0.3rem' }}>NGO Login</h2>
        <p className="card-desc" style={{ marginBottom: '1.8rem' }}>
          Welcome back! Sign in to manage claims and collect donations.
        </p>
        
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="username">NGO Username</label>
            <input 
              id="username"
              type="text" 
              className={`form-control ${errors.username ? 'border-red-500 focus:border-red-500' : ''}`} 
              placeholder="Enter your organization username"
              {...register('username')}
            />
            {errors.username && (
              <span className="text-red-500 text-xs mt-1 block">{errors.username.message}</span>
            )}
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input 
              id="password"
              type="password" 
              className={`form-control ${errors.password ? 'border-red-500 focus:border-red-500' : ''}`} 
              placeholder="••••••••"
              {...register('password')}
            />
            {errors.password && (
              <span className="text-red-500 text-xs mt-1 block">{errors.password.message}</span>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <Link to="/forgot-password" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Forgot Password?
              </Link>
            </div>
          </div>
          <button 
            type="submit" 
            style={{ 
              width: '100%', marginTop: '1rem', gap: '0.5rem',
              background: 'linear-gradient(135deg, #0D9488, #0891B2)',
              boxShadow: '0 4px 15px rgba(13, 148, 136, 0.25)'
            }} 
            className="btn"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In as NGO'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>
        
        <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            Don't have an NGO account? <Link to="/register">Register here</Link>
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Are you a donor? <Link to="/donor-login" style={{ color: '#E8544E' }}>Login as Donor →</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default NGOLogin;
