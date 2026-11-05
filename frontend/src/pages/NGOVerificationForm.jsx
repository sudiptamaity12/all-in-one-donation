import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  ShieldCheck, Upload, FileText, AlertTriangle, Clock, CheckCircle,
  XCircle, Building2, Phone, MapPin, Globe, ChevronRight, Loader2, Image as ImageIcon, Briefcase, Mail
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { getSubmissionErrorMessage } from './ngoVerificationUtils.mjs';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];

const ngoSchema = z.object({
  organization_name: z.string().min(2, 'Organization name is required'),
  registration_number: z.string().min(2, 'Registration number is required'),
  pan_number: z.string().length(10, 'PAN number must be exactly 10 characters').regex(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i, 'Invalid PAN format'),
  registration_type: z.string().min(1, 'Registration type is required'),
  gst_number: z.string().optional().or(z.literal('')),
  state: z.string().min(2, 'State is required'),
  city: z.string().min(2, 'City is required'),
  pin_code: z.string().min(6, 'PIN Code must be at least 6 digits'),
  address: z.string().min(5, 'Full address is required'),
  authorized_person_name: z.string().min(2, 'Authorized person name is required'),
  authorized_person_designation: z.string().min(2, 'Designation is required'),
  phone: z.string().min(10, 'Phone number must be at least 10 digits'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  official_website: z.string().url('Invalid URL').optional().or(z.literal('')),
  description: z.string().optional().or(z.literal('')),
});

const NGOVerificationForm = () => {
  const navigate = useNavigate();
  const [status, setStatus] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);

  const [files, setFiles] = useState({
    ngo_logo: null,
    registration_certificate: null,
    pan_document: null,
    gst_certificate: null,
    certificate_80G: null,
    certificate_12A: null,
  });

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(ngoSchema),
    defaultValues: {
      organization_name: '',
      registration_number: '',
      pan_number: '',
      registration_type: '',
      gst_number: '',
      state: '',
      city: '',
      pin_code: '',
      address: '',
      authorized_person_name: '',
      authorized_person_designation: '',
      phone: '',
      email: '',
      official_website: '',
      description: '',
    }
  });

  const fetchStatus = useCallback(async () => {
    try {
      const res = await api.get('/users/ngo/status/');
      if (res.data.verification_status) {
        setStatus(res.data.verification_status);
        setProfileData(res.data);
        if (res.data.verification_status === 'REJECTED') {
          reset({
            organization_name: res.data.organization_name || '',
            registration_number: res.data.registration_number || '',
            pan_number: res.data.pan_number || '',
            registration_type: res.data.registration_type || '',
            gst_number: res.data.gst_number || '',
            state: res.data.state || '',
            city: res.data.city || '',
            pin_code: res.data.pin_code || '',
            address: res.data.address || '',
            authorized_person_name: res.data.authorized_person_name || '',
            authorized_person_designation: res.data.authorized_person_designation || '',
            phone: res.data.phone || '',
            email: res.data.email || '',
            official_website: res.data.official_website || '',
            description: res.data.description || '',
          });
        }
      } else {
        setStatus('NOT_SUBMITTED');
      }
    } catch {
      setStatus('NOT_SUBMITTED');
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  useEffect(() => {
    return () => {
      if (logoPreview) {
        URL.revokeObjectURL(logoPreview);
      }
    };
  }, [logoPreview]);

  const handleFileChange = (e) => {
    const { name, files: fileList } = e.target;
    if (fileList[0]) {
      const file = fileList[0];
      
      const isLogo = name === 'ngo_logo';
      const normalizedType = file.type?.toLowerCase() || '';
      const extension = file.name?.split('.').pop()?.toLowerCase() || '';
      const acceptedExtensions = isLogo ? ['png', 'jpg', 'jpeg'] : ['pdf', 'png', 'jpg', 'jpeg'];
      const validTypes = isLogo ? ACCEPTED_IMAGE_TYPES : ACCEPTED_FILE_TYPES;
      const isValidType = validTypes.includes(normalizedType) || acceptedExtensions.includes(extension);
      
      if (!isValidType) {
        toast.error(`Invalid file type. ${isLogo ? 'Images only.' : 'PDF or Images only.'}`);
        e.target.value = '';
        return;
      }
      
      if (file.size > MAX_FILE_SIZE) {
        toast.error('File size must be under 5MB.');
        e.target.value = '';
        return;
      }
      
      if (isLogo) {
        if (logoPreview) {
          URL.revokeObjectURL(logoPreview);
        }
        setLogoPreview(URL.createObjectURL(file));
      }
      
      setFiles(prev => ({ ...prev, [name]: file }));
    }

    e.target.value = '';
  };

  const onSubmit = async (data) => {
    if (status === 'NOT_SUBMITTED') {
      if (!files.registration_certificate) {
        toast.error('Registration certificate is required.');
        return;
      }
      if (!files.pan_document) {
        toast.error('PAN document is required.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, val]) => {
        if (val) formData.append(key, val);
      });
      Object.entries(files).forEach(([key, val]) => {
        if (val) formData.append(key, val);
      });

      await api.post('/users/ngo/verify/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Verification documents submitted successfully! 🎉');
      setFiles({
        ngo_logo: null,
        registration_certificate: null,
        pan_document: null,
        gst_certificate: null,
        certificate_80G: null,
        certificate_12A: null,
      });
      if (logoPreview) {
        URL.revokeObjectURL(logoPreview);
      }
      setLogoPreview(null);
      fetchStatus();
    } catch (err) {
      toast.error(getSubmissionErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-125">
        <Loader2 className="w-8 h-8 animate-spin text-(--primary)" />
      </div>
    );
  }

  if (status === 'VERIFIED') {
    return (
      <div className="container py-12 slide-up" style={{ maxWidth: '640px', margin: '0 auto' }}>
        <div className="glass rounded-3xl p-10 text-center border border-emerald-200 shadow-lg">
          <div className="mx-auto w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
            <CheckCircle size={40} className="text-emerald-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text)' }}>NGO Verified ✅</h2>
          <p className="text-(--text-muted) mb-6">Your organization has been verified by our team. You now have full access to the platform.</p>
          <button
            onClick={() => navigate('/ngo-dashboard')}
            className="px-8 py-3 rounded-xl font-bold text-white transition-all hover:opacity-90 cursor-pointer shadow-md"
            style={{ background: 'var(--primary)' }}
          >
            Go to Dashboard <ChevronRight size={18} className="inline ml-1" />
          </button>
        </div>
      </div>
    );
  }

  if (status === 'PENDING') {
    return (
      <div className="container py-12 slide-up" style={{ maxWidth: '640px', margin: '0 auto' }}>
        <div className="glass rounded-3xl p-10 text-center border border-amber-200 shadow-lg">
          <div className="mx-auto w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mb-6">
            <Clock size={40} className="text-amber-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text)' }}>Verification Pending ⏳</h2>
          <p className="text-(--text-muted) mb-4">Your documents have been submitted and are under review by our admin team. This usually takes 1–3 business days.</p>
          <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-left text-sm text-amber-800">
            <p className="font-semibold mb-1 flex items-center gap-2"><Clock size={14} /> Submitted on</p>
            <p>{profileData?.submitted_at ? new Date(profileData.submitted_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'}</p>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'SUSPENDED') {
    return (
      <div className="container py-12 slide-up" style={{ maxWidth: '640px', margin: '0 auto' }}>
        <div className="glass rounded-3xl p-10 text-center border border-red-200 shadow-lg">
          <div className="mx-auto w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-6">
            <AlertTriangle size={40} className="text-red-600" />
          </div>
          <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--text)' }}>Account Suspended 🚫</h2>
          <p className="text-(--text-muted) mb-4">Your NGO account has been suspended. Please contact our support team for more information.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10 slide-up" style={{ maxWidth: '800px', margin: '0 auto' }}>
      {status === 'REJECTED' && profileData?.rejection_reason && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 mb-8 flex items-start gap-3">
          <XCircle size={22} className="text-red-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-red-800 mb-1">Your previous submission was rejected</h4>
            <p className="text-sm text-red-700">{profileData.rejection_reason}</p>
            <p className="text-xs text-red-500 mt-2">Please correct the issues and resubmit your documents below.</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-white">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-(--primary) rounded-xl flex items-center justify-center">
              <ShieldCheck size={22} className="text-white" />
            </div>
            <h2 className="text-xl font-bold" style={{ color: 'var(--text)' }}>
              {status === 'REJECTED' ? 'Resubmit Verification' : 'NGO Verification'}
            </h2>
          </div>
          <p className="text-sm text-(--text-muted)">Complete the form below to verify your organization and unlock full platform access.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-8 space-y-8">
          {/* Logo Upload Section */}
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden shrink-0">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo Preview" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon size={32} className="text-slate-400" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-800 mb-1">NGO Logo (Optional)</h3>
              <p className="text-xs text-slate-500 mb-3">Upload your organization logo (PNG/JPG, max 2MB)</p>
              <label className="cursor-pointer px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-(--text) hover:bg-slate-50 transition-all inline-block shadow-sm">
                Choose Image
                <input type="file" name="ngo_logo" accept=".png,.jpg,.jpeg" onChange={handleFileChange} className="hidden" />
              </label>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Organization Details */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-800 mb-4 flex items-center gap-2">
              <Building2 size={16} /> Organization Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-(--text) mb-2">Organization Name *</label>
                <input
                  {...register('organization_name')}
                  placeholder="Official registered name"
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all ${errors.organization_name ? 'border-red-500 ring-1 ring-red-500' : 'border-(--border) hover:border-gray-300'}`}
                />
                {errors.organization_name && <p className="text-red-500 text-xs mt-1.5">{errors.organization_name.message}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-(--text) mb-2">Registration Number *</label>
                <input
                  {...register('registration_number')}
                  placeholder="REG-3452-54"
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all ${errors.registration_number ? 'border-red-500 ring-1 ring-red-500' : 'border-(--border) hover:border-gray-300'}`}
                />
                {errors.registration_number && <p className="text-red-500 text-xs mt-1.5">{errors.registration_number.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-(--text) mb-2">Registration Type *</label>
                <select
                  {...register('registration_type')}
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all ${errors.registration_type ? 'border-red-500 ring-1 ring-red-500' : 'border-(--border) hover:border-gray-300'}`}
                >
                  <option value="">Select Type</option>
                  <option value="TRUST">Trust</option>
                  <option value="SOCIETY">Society</option>
                  <option value="SECTION_8">Section 8 Company</option>
                  <option value="OTHER">Other</option>
                </select>
                {errors.registration_type && <p className="text-red-500 text-xs mt-1.5">{errors.registration_type.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-(--text) mb-2">PAN Number *</label>
                <input
                  {...register('pan_number')}
                  placeholder="ABCDE1234F"
                  maxLength={10}
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all uppercase ${errors.pan_number ? 'border-red-500 ring-1 ring-red-500' : 'border-(--border) hover:border-gray-300'}`}
                />
                {errors.pan_number && <p className="text-red-500 text-xs mt-1.5">{errors.pan_number.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-(--text) mb-2">GST Number (Optional)</label>
                <input
                  {...register('gst_number')}
                  placeholder="22AAAAA0000A1Z5"
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all uppercase ${errors.gst_number ? 'border-red-500 ring-1 ring-red-500' : 'border-(--border) hover:border-gray-300'}`}
                />
                {errors.gst_number && <p className="text-red-500 text-xs mt-1.5">{errors.gst_number.message}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-(--text) mb-2">Description / About</label>
                <textarea
                  {...register('description')}
                  rows={3}
                  placeholder="Briefly describe your NGO's mission and activities"
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all ${errors.description ? 'border-red-500 ring-1 ring-red-500' : 'border-(--border) hover:border-gray-300'}`}
                ></textarea>
                {errors.description && <p className="text-red-500 text-xs mt-1.5">{errors.description.message}</p>}
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Contact & Address */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-800 mb-4 flex items-center gap-2">
              <MapPin size={16} /> Contact & Address
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-(--text) mb-2">Email Address</label>
                <input
                  type="email"
                  {...register('email')}
                  placeholder="contact@ngo.org"
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all ${errors.email ? 'border-red-500' : 'border-(--border)'}`}
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-(--text) mb-2">Phone Number *</label>
                <input
                  type="tel"
                  {...register('phone')}
                  placeholder="9933831795"
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all ${errors.phone ? 'border-red-500' : 'border-(--border)'}`}
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
              </div>
              
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-(--text) mb-2">Official Website</label>
                <input
                  type="url"
                  {...register('official_website')}
                  placeholder="https://yourorganization.org"
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all ${errors.official_website ? 'border-red-500' : 'border-(--border)'}`}
                />
                {errors.official_website && <p className="text-red-500 text-xs mt-1">{errors.official_website.message}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-(--text) mb-2">Registered Address *</label>
                <input
                  {...register('address')}
                  placeholder="Building, Street, Area"
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all ${errors.address ? 'border-red-500' : 'border-(--border)'}`}
                />
                {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-(--text) mb-2">City *</label>
                <input
                  {...register('city')}
                  placeholder="City"
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all ${errors.city ? 'border-red-500' : 'border-(--border)'}`}
                />
                {errors.city && <p className="text-red-500 text-xs mt-1">{errors.city.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-(--text) mb-2">State *</label>
                <input
                  {...register('state')}
                  placeholder="State"
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all ${errors.state ? 'border-red-500' : 'border-(--border)'}`}
                />
                {errors.state && <p className="text-red-500 text-xs mt-1">{errors.state.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-(--text) mb-2">PIN Code *</label>
                <input
                  {...register('pin_code')}
                  placeholder="123456"
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all ${errors.pin_code ? 'border-red-500' : 'border-(--border)'}`}
                />
                {errors.pin_code && <p className="text-red-500 text-xs mt-1">{errors.pin_code.message}</p>}
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Authorized Person */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-800 mb-4 flex items-center gap-2">
              <Briefcase size={16} /> Authorized Person Details
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-(--text) mb-2">Authorized Person Name *</label>
                <input
                  {...register('authorized_person_name')}
                  placeholder="Full name"
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all ${errors.authorized_person_name ? 'border-red-500' : 'border-(--border)'}`}
                />
                {errors.authorized_person_name && <p className="text-red-500 text-xs mt-1">{errors.authorized_person_name.message}</p>}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-(--text) mb-2">Designation *</label>
                <input
                  {...register('authorized_person_designation')}
                  placeholder="e.g. Founder, President"
                  className={`w-full px-4 py-3 rounded-xl border bg-(--surface) text-(--text) text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-(--primary) transition-all ${errors.authorized_person_designation ? 'border-red-500' : 'border-(--border)'}`}
                />
                {errors.authorized_person_designation && <p className="text-red-500 text-xs mt-1">{errors.authorized_person_designation.message}</p>}
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Documents */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-800 mb-4 flex items-center gap-2">
              <FileText size={16} /> Document Upload
            </h3>
            <p className="text-xs text-(--text-muted) mb-4">Accepted formats: PDF, PNG, JPG, JPEG. Max file size: 5MB each.</p>

            <div className="space-y-4">
              {[
                { key: 'registration_certificate', label: 'Registration Certificate *' },
                { key: 'pan_document', label: 'PAN Document *' },
                { key: 'gst_certificate', label: 'GST Certificate (Optional)' },
                { key: 'certificate_80G', label: '80G Certificate (Optional)' },
                { key: 'certificate_12A', label: '12A Certificate (Optional)' },
              ].map(({ key, label }) => (
                <div key={key} className="flex items-center gap-3 bg-(--surface-light) border border-(--border) rounded-xl px-4 py-3 transition-all hover:border-(--primary) hover:shadow-sm">
                  <FileText size={18} className="text-slate-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-(--text) truncate">{label}</p>
                    <p className="text-xs text-(--text-muted) truncate">
                      {files[key] ? files[key].name : 'No file chosen'}
                    </p>
                  </div>
                  <label className="cursor-pointer px-4 py-1.5 bg-white border border-(--border) rounded-lg text-xs font-semibold text-(--text) hover:bg-slate-50 transition-all shrink-0">
                    Browse
                    <input
                      type="file"
                      name={key}
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-xl font-bold text-white transition-all hover:opacity-90 cursor-pointer shadow-md disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg mt-6"
            style={{ background: 'linear-gradient(135deg, var(--primary), #d44a44)' }}
          >
            {submitting ? (
              <><Loader2 size={20} className="animate-spin" /> Submitting Documents...</>
            ) : (
              <><ShieldCheck size={20} /> Submit for Verification</>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default NGOVerificationForm;
