import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, Building2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const registrationSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters').max(30, 'Username must be under 30 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  isNgo: z.boolean(),
  organizationName: z.string().optional(),
  registrationNumber: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.isNgo) {
    if (!data.organizationName || data.organizationName.trim().length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Organization name is required (min 3 chars)',
        path: ['organizationName'],
      });
    }
    if (!data.registrationNumber || data.registrationNumber.trim().length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Registration number is required (min 3 chars)',
        path: ['registrationNumber'],
      });
    }
  }
});

const RegistrationForm = ({ isNGOInitial = false }) => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(registrationSchema),
    defaultValues: { 
      username: '', email: '', password: '', isNgo: isNGOInitial,
      organizationName: '', registrationNumber: ''
    }
  });

  const isNgoChecked = watch('isNgo');

  const onSubmit = async (data) => {
    setLoading(true);
    
    // Prepare the payload (clear organization data if not registering as NGO)
    const payload = {
      username: data.username,
      email: data.email,
      password: data.password,
      isNgo: data.isNgo,
      organizationName: data.isNgo ? data.organizationName : '',
      registrationNumber: data.isNgo ? data.registrationNumber : ''
    };

    try {
      const res = await api.post('/users/register/', payload);
      
      const isNGO = res.data.user.is_ngo;
      login(res.data.access, res.data.refresh, res.data.user, isNGO ? 'ngo' : 'donor');
      
      toast.success('Registration successful! Welcome aboard! 🎉');
      
      if (isNGO) {
        navigate('/ngo-verification');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      console.error("Registration error:", err.response?.data);
      if (err.response?.data) {
        const fieldErrors = err.response.data;
        if (typeof fieldErrors === 'string') {
          if (fieldErrors.includes('<html') || fieldErrors.includes('<!DOCTYPE')) {
            toast.error('Server error. Please ensure backend is properly configured.');
          } else {
            toast.error(fieldErrors);
          }
        } else if (typeof fieldErrors === 'object') {
          const firstError = Object.values(fieldErrors)[0];
          const errorMsg = Array.isArray(firstError) ? firstError[0] : (typeof firstError === 'string' ? firstError : 'Registration failed');
          toast.error(errorMsg);
        } else {
          toast.error('Registration failed.');
        }
      } else {
        toast.error('Registration failed. Please check your connection to the server.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ flexGrow: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 0' }}>
      <div className="auth-container glass slide-up" style={{ maxWidth: '500px', width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ 
            display: 'inline-flex', background: isNGOInitial ? 'rgba(45, 212, 191, 0.12)' : 'rgba(232, 84, 78, 0.08)', 
            borderRadius: '16px', padding: '1rem', marginBottom: '1rem' 
          }}>
            {isNGOInitial ? <Building2 size={32} style={{ color: '#2DD4BF' }} /> : <Heart size={32} style={{ color: '#E8544E' }} />}
          </div>
          <h2 style={{ fontSize: '1.8rem', marginBottom: '0.5rem' }}>
            {isNGOInitial ? 'NGO Registration' : 'Donor Registration'}
          </h2>
          <p className="card-desc">Join GiveHope to make a difference</p>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="username">Username</label>
            <input 
              id="username"
              type="text" 
              className={`form-control ${errors.username ? 'border-red-500 focus:border-red-500' : ''}`} 
              placeholder="johndoe"
              {...register('username')}
            />
            {errors.username && (
              <span className="text-red-500 text-xs mt-1 block">{errors.username.message}</span>
            )}
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email</label>
            <input 
              id="email"
              type="email" 
              className={`form-control ${errors.email ? 'border-red-500 focus:border-red-500' : ''}`} 
              placeholder="john@example.com"
              {...register('email')}
            />
            {errors.email && (
              <span className="text-red-500 text-xs mt-1 block">{errors.email.message}</span>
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
          </div>

          {isNGOInitial && (
            <>
              <div 
                className="form-group" 
                style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', cursor: 'pointer' }}
                onClick={() => setValue('isNgo', !isNgoChecked, { shouldValidate: true })}
              >
                <input 
                  type="checkbox" 
                  className="form-checkbox"
                  style={{ width: '1.2rem', height: '1.2rem', cursor: 'pointer' }}
                  checked={isNgoChecked}
                  onChange={() => {}} // Handled by parent div onClick
                  aria-label="Register as NGO checkbox"
                />
                <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>I am an NGO and would like to claim donations</span>
              </div>
              
              {isNgoChecked && (
                <div className="slide-up" style={{ padding: '1rem', background: 'rgba(45, 212, 191, 0.05)', borderRadius: '12px', border: '1px solid rgba(45, 212, 191, 0.1)', marginBottom: '1.5rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="organizationName">Organization Name</label>
                    <input 
                      id="organizationName"
                      type="text" 
                      className={`form-control ${errors.organizationName ? 'border-red-500 focus:border-red-500' : ''}`} 
                      placeholder="Helping Hands Foundation"
                      {...register('organizationName')}
                    />
                    {errors.organizationName && (
                      <span className="text-red-500 text-xs mt-1 block">{errors.organizationName.message}</span>
                    )}
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" htmlFor="registrationNumber">Registration Number</label>
                    <input 
                      id="registrationNumber"
                      type="text" 
                      className={`form-control ${errors.registrationNumber ? 'border-red-500 focus:border-red-500' : ''}`} 
                      placeholder="NGO-12345-ABC"
                      {...register('registrationNumber')}
                    />
                    {errors.registrationNumber && (
                      <span className="text-red-500 text-xs mt-1 block">{errors.registrationNumber.message}</span>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ 
              width: '100%', marginTop: '1rem',
              background: isNGOInitial ? 'linear-gradient(135deg, #2DD4BF, #06B6D4)' : ''
            }} 
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>
        
        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.9rem' }}>
          <p style={{ color: 'var(--text-muted)' }}>
            Already have an account? <Link to="/login">Log in</Link>
          </p>
          <Link to="/register" style={{ display: 'inline-block', marginTop: '0.5rem', color: 'var(--text-muted)' }}>
            ← Back to selection
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegistrationForm;
