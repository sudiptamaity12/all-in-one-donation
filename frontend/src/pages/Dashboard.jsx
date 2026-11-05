import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Helmet } from 'react-helmet-async';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { Package, PlusCircle, Activity, AlertCircle, Clock, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { SkeletonStats, SkeletonList } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

import foodImg from '../assets/food.png';
import animalFoodImg from '../assets/animal_food.png';
import medicineImg from '../assets/medicine.png';
import clothesImg from '../assets/clothes.png';
import moneyImg from '../assets/money.png';
import bloodImg from '../assets/blood.png';
import educationImg from '../assets/education.png';

const categoryImageMap = {
  FOOD: foodImg,
  ANIMAL_FOOD: animalFoodImg,
  MEDICINE: medicineImg,
  CLOTHES: clothesImg,
  MONEY: moneyImg,
  BLOOD: bloodImg,
  EDUCATION: educationImg,
};

const donationFormSchema = z.object({
  category: z.enum(['FOOD', 'ANIMAL_FOOD', 'MEDICINE', 'CLOTHES', 'MONEY', 'BLOOD', 'EDUCATION']),
  title: z.string().optional(),
  description: z.string().optional(),
  quantity: z.string().optional(),
  preparation_time: z.string().optional(),
  expiry_time: z.string().optional(),
  batch_number: z.string().optional(),
  donor_name: z.string().optional(),
  donor_address: z.string().optional(),
  amount: z.string().optional(),
  bank_details: z.string().optional(),
  payment_proof_image: z.any().optional(),
  food_type: z.string().optional(),
  size: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.category !== 'MONEY') {
    if (!data.title || data.title.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Donation Title/Group is required',
        path: ['title'],
      });
    }
    if (!data.description || data.description.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Description is required',
        path: ['description'],
      });
    }
    if (!data.quantity || data.quantity.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Quantity is required',
        path: ['quantity'],
      });
    }
    // Prevent negative quantities if quantity starts or is written as a negative number
    if (data.quantity && /^-/.test(data.quantity.trim())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Quantity cannot be negative',
        path: ['quantity'],
      });
    }
  }

  if (['FOOD', 'ANIMAL_FOOD', 'MEDICINE'].includes(data.category)) {
    if (!data.expiry_time) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Expiry time is required',
        path: ['expiry_time'],
      });
    }
  }

  if (data.category === 'CLOTHES') {
    if (!data.size) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Size selection is required',
        path: ['size'],
      });
    }
  }

  if (data.category === 'MONEY') {
    if (!data.donor_name || data.donor_name.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Full Name is required',
        path: ['donor_name'],
      });
    }
    if (!data.donor_address || data.donor_address.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Address is required',
        path: ['donor_address'],
      });
    }
    if (!data.amount || Number(data.amount) <= 0 || isNaN(Number(data.amount))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'A valid donation amount greater than 0 is required',
        path: ['amount'],
      });
    }
  }
});

// Memoized listing item to prevent unnecessary list re-renders
const DonationItem = React.memo(({ donation, onCancel }) => {
  const getStatusBadge = (status) => {
    switch(status) {
      case 'AVAILABLE': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Available</span>;
      case 'CLAIMED': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">Claimed</span>;
      case 'COMPLETED': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">Completed</span>;
      default: return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200">{status}</span>;
    }
  };

  return (
    <div className="bg-(--surface) p-5 rounded-2xl border border-(--border) shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex flex-col md:flex-row gap-6">
        {/* Donation Image */}
        <div className="relative group overflow-hidden rounded-xl md:w-48 h-48 md:h-auto shrink-0">
          <img 
            src={categoryImageMap[donation.category] || foodImg} 
            alt={donation.category} 
            loading="lazy"
            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 z-20">
            {getStatusBadge(donation.status)}
          </div>
        </div>

        {/* Donation Details */}
        <div className="flex flex-col justify-between py-1 grow">
          <div>
            <div className="flex items-center justify-between mb-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-(--primary)">
                  {donation.category.replace('_', ' ')}
                </span>
                {donation.food_type && (
                  <>
                    <span className="w-1 h-1 bg-(--border) rounded-full"></span>
                    <span className="text-xs font-semibold text-(--text-muted)">
                      {donation.food_type}
                    </span>
                  </>
                )}
                <span className="w-1 h-1 bg-(--border) rounded-full"></span>
                <span className="text-xs text-(--text-muted) flex items-center gap-1">
                  <Clock size={12} /> {new Date(donation.created_at).toLocaleDateString()}
                </span>
              </div>
              <span className="text-xs font-mono font-semibold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                {donation.reference_id}
              </span>
            </div>
            
            <h4 className="text-xl font-bold text-(--text) mb-2">{donation.title}</h4>
            <p className="text-sm text-(--text-muted) leading-relaxed mb-4 line-clamp-3">
              {donation.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-(--border) mt-auto">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-(--surface-light) border border-(--border) px-3 py-1.5 rounded-lg text-sm font-semibold text-(--text)">
                <Package size={16} className="text-(--text-muted)" /> 
                <span className={donation.category === 'MONEY' ? 'text-emerald-600' : ''}>
                  {donation.category === 'MONEY' ? `$${donation.amount}` : donation.quantity}
                </span>
                {donation.category === 'CLOTHES' && donation.size && ` (Size: ${donation.size})`}
              </div>
            </div>
            
            {/* Action buttons */}
            <div className="flex items-center gap-3">
              {donation.status === 'AVAILABLE' && (
                <button 
                  onClick={() => onCancel(donation.id)}
                  className="text-sm font-semibold text-red-500 bg-red-50 hover:bg-red-100 border border-red-200 px-4 py-2 rounded-xl transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-red-400"
                  aria-label={`Cancel donation ${donation.title}`}
                >
                  Cancel Listing
                </button>
              )}
              <button
                onClick={() => window.location.href = `/dashboard/donations/${donation.id}`}
                className="text-sm font-semibold text-(--primary) border border-(--primary) hover:bg-[rgba(232,84,78,0.05)] px-4 py-2 rounded-xl transition-all duration-300"
              >
                View Details
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

const MoneyDonationItem = React.memo(({ donation }) => {
  const [showImage, setShowImage] = useState(false);
  const getStatusBadge = (status) => {
    switch(status) {
      case 'PENDING': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">Pending</span>;
      case 'VERIFIED': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Verified</span>;
      case 'REJECTED': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200">Rejected</span>;
      default: return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200">{status}</span>;
    }
  };

  return (
    <div className="bg-(--surface) p-5 rounded-2xl border border-(--border) shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
        <div className="flex gap-4 items-center">
            <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center border border-teal-100 shrink-0">
            <img src={moneyImg} alt="Money" className="w-8 h-8 object-contain" />
            </div>
            <div>
            <div className="flex items-center gap-3 mb-1 flex-wrap">
                <h4 className="text-xl font-bold text-teal-900">₹{parseFloat(donation.amount).toFixed(2)}</h4>
                {getStatusBadge(donation.payment_status)}
            </div>
            <p className="text-sm text-slate-500 flex items-center gap-1 font-semibold">
                Ref: {donation.reference_id || 'N/A'}
            </p>
            <p className="text-sm text-slate-500 flex items-center gap-1">
                <Clock size={12} /> {new Date(donation.created_at).toLocaleString()}
            </p>
            </div>
        </div>
        <div className="text-left md:text-right text-sm">
            {donation.transaction_id && (
                <p className="text-slate-600"><span className="font-bold">TXN ID:</span> {donation.transaction_id}</p>
            )}
            {donation.payment_screenshot && (
                <button onClick={() => setShowImage(!showImage)} className="text-teal-600 font-semibold hover:underline mt-2 inline-block">
                    {showImage ? 'Hide Screenshot' : 'View Screenshot'}
                </button>
            )}
        </div>
      </div>
      {showImage && donation.payment_screenshot && (
          <div className="mt-4 border border-teal-100 rounded-xl p-2 bg-teal-50 flex justify-center">
              <img src={donation.payment_screenshot} alt="Payment Proof" className="max-h-64 object-contain rounded-lg shadow-sm" />
          </div>
      )}
      {donation.verification_notes && (
        <div className={`mt-4 p-3 rounded-lg border text-sm ${donation.payment_status === 'REJECTED' ? 'bg-red-50 text-red-800 border-red-200' : 'bg-blue-50 text-blue-800 border-blue-200'}`}>
            <span className="font-bold">Admin Remarks:</span> {donation.verification_notes}
        </div>
      )}
    </div>
  );
});

const Dashboard = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const { username } = useAuth();

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm({
    resolver: zodResolver(donationFormSchema),
    defaultValues: {
      category: 'FOOD', title: '', description: '', quantity: '',
      preparation_time: '', expiry_time: '', batch_number: '',
      donor_name: '', donor_address: '', payment_proof_info: '',
      food_type: 'Prepared Food', amount: '', bank_details: '', size: ''
    }
  });

  const selectedCategory = watch('category');
  const foodType = watch('food_type');

  const fetchDonations = useCallback(async () => {
    try {
      const res = await api.get('/donations/?user=me');
      const donationData = Array.isArray(res.data) ? res.data : res.data?.results || [];
      setDonations(donationData);
    } catch (err) {
      console.error("Failed to fetch donations", err);
      toast.error('Failed to load donations history.');
    } finally {
      setLoading(false);
    }
  }, []);

  const [moneyDonations, setMoneyDonations] = useState([]);
  const [moneyTotal, setMoneyTotal] = useState(0);
  const [moneyPage, setMoneyPage] = useState(1);
  const [moneyStatus, setMoneyStatus] = useState('');
  const [moneySearch, setMoneySearch] = useState('');
  
  const fetchMoneyDonations = useCallback(async () => {
    try {
      const res = await api.get('/money-donations/', {
          params: {
              page: moneyPage,
              status: moneyStatus,
              search: moneySearch
          }
      });
      const data = Array.isArray(res.data) ? res.data : res.data?.results || [];
      setMoneyDonations(data);
      if (res.data?.count !== undefined) {
          setMoneyTotal(res.data.count);
      } else {
          setMoneyTotal(data.length);
      }
    } catch (err) {
      console.error("Failed to fetch money donations", err);
    }
  }, [moneyPage, moneyStatus, moneySearch]);

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);

  useEffect(() => {
    fetchMoneyDonations();
  }, [fetchMoneyDonations]);

  const handleCancelListing = useCallback(async (donationId) => {
    if (!window.confirm('Are you sure you want to cancel this donation listing?')) return;
    
    const cancelPromise = api.delete(`/donations/${donationId}/`);
    
    toast.promise(cancelPromise, {
      loading: 'Cancelling listing...',
      success: 'Donation listing cancelled successfully! 🗑️',
      error: 'Failed to cancel donation listing.'
    });

    try {
      await cancelPromise;
      fetchDonations();
    } catch (err) {
      console.error(err);
    }
  }, [fetchDonations]);

  const onSubmit = useCallback((data) => {
    const formDataPayload = new FormData();
    Object.keys(data).forEach(key => {
      if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
        if (key === 'payment_proof_image' && data[key][0]) {
          formDataPayload.append(key, data[key][0]);
        } else {
          formDataPayload.append(key, data[key]);
        }
      }
    });

    if (data.category === 'MONEY') {
      formDataPayload.set('title', `Money Donation from ${data.donor_name}`);
      formDataPayload.set('description', `Donation of $${data.amount} by ${data.donor_name}. Bank Details: ${data.bank_details || 'Not provided'}`);
      formDataPayload.set('quantity', `$${data.amount}`);
      formDataPayload.set('payment_proof_info', 'Image Proof Provided');
    }

    const submitPromise = api.post('/donations/', formDataPayload, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }).then(() => {
      setShowForm(false);
      reset();
      fetchDonations();
    }).catch(err => {
      throw err.response?.data?.detail || 'Failed to list donation.';
    });

    toast.promise(submitPromise, {
      loading: 'Listing your donation...',
      success: 'Donation listed successfully! Thank you for your support! 🎉',
      error: (err) => err
    });
  }, [fetchDonations, reset]);

  // Memoized stats filtering to prevent recalculation on every render
  const stats = useMemo(() => {
    const donationList = Array.isArray(donations) ? donations : [];
    return {
      total: donationList.length,
      claimed: donationList.filter(d => d.status === 'CLAIMED').length,
      available: donationList.filter(d => d.status === 'AVAILABLE').length,
    };
  }, [donations]);

  return (
    <div className="space-y-8 pb-12">
      <Helmet>
        <title>Donor Dashboard | GiveHope</title>
        <meta name="description" content="Manage your active donations, view impact stats, and contribute new food, medicine, and clothes resources." />
      </Helmet>
      {/* Header Area */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 slide-up">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight mb-2" style={{ color: 'var(--text)' }}>
            Welcome back, <span className="text-gradient">{username || 'Donor'}</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Manage your contributions and track their real-world impact.</p>
        </div>
        <button 
          onClick={() => {
            setShowForm(!showForm);
            reset();
          }}
          className="btn btn-primary shadow-md hover:shadow-lg transition-all duration-300 focus:ring-4 focus:ring-red-300"
          aria-expanded={showForm}
          aria-label="Toggle creation form"
        >
          <PlusCircle size={20} className="mr-2" />
          {showForm ? 'Cancel Creation' : 'New Donation'}
        </button>
      </div>

      {/* Stats row */}
      {loading ? (
        <SkeletonStats />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="bg-(--surface) p-6 rounded-2xl border border-(--border) shadow-sm relative overflow-hidden transition-all duration-300 hover:shadow-md">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[rgba(232,84,78,0.06)] rounded-full blur-2xl -mr-8 -mt-8"></div>
            <div className="flex items-center gap-5 relative z-10">
              <div className="bg-[rgba(232,84,78,0.1)] p-4 rounded-xl text-(--primary) border border-[rgba(232,84,78,0.15)]">
                <Package size={28} />
              </div>
              <div>
                <p className="text-xs font-semibold text-(--text-muted) uppercase tracking-wider mb-1">Total Impact</p>
                <h3 className="text-3xl font-bold text-(--text)">{stats.total} <span className="text-sm font-normal text-(--text-muted)">items</span></h3>
              </div>
            </div>
          </div>
          
          <div className="bg-(--surface) p-6 rounded-2xl border border-(--border) shadow-sm relative overflow-hidden transition-all duration-300 hover:shadow-md">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[rgba(45,212,191,0.06)] rounded-full blur-2xl -mr-8 -mt-8"></div>
            <div className="flex items-center gap-5 relative z-10">
              <div className="bg-[rgba(45,212,191,0.1)] p-4 rounded-xl text-(--secondary) border border-[rgba(45,212,191,0.15)]">
                <Activity size={28} />
              </div>
              <div>
                <p className="text-xs font-semibold text-(--text-muted) uppercase tracking-wider mb-1">Active Claims</p>
                <h3 className="text-3xl font-bold text-(--text)">{stats.claimed}</h3>
              </div>
            </div>
          </div>

          <div className="bg-(--surface) p-6 rounded-2xl border border-(--border) shadow-sm relative overflow-hidden transition-all duration-300 hover:shadow-md">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[rgba(245,158,11,0.06)] rounded-full blur-2xl -mr-8 -mt-8"></div>
            <div className="flex items-center gap-5 relative z-10">
              <div className="bg-[rgba(245,158,11,0.1)] p-4 rounded-xl text-amber-500 border border-[rgba(245,158,11,0.15)]">
                <AlertCircle size={28} />
              </div>
              <div>
                <p className="text-xs font-semibold text-(--text-muted) uppercase tracking-wider mb-1">Pending Pickup</p>
                <h3 className="text-3xl font-bold text-(--text)">{stats.available}</h3>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Creation Form */}
      {showForm && (
        <div className="glass p-8 rounded-2xl border border-[rgba(232,84,78,0.2)] relative overflow-hidden mt-8" role="dialog" aria-modal="true" aria-labelledby="form-title">
          <div className="absolute top-0 left-0 w-full h-0.75 bg-linear-to-r from-red-500 via-amber-500 to-teal-400"></div>
          <h2 id="form-title" className="text-xl font-bold text-(--text) mb-6 flex items-center gap-3">
            <PlusCircle className="text-(--primary)" /> Create New Donation
          </h2>
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="form-group mb-0">
                <label className="form-label font-bold" htmlFor="category">Category</label>
                <select 
                  id="category"
                  className="form-control focus:border-red-500 focus:ring-2 focus:ring-red-200"
                  {...register('category')}
                >
                  <option value="FOOD">Food</option>
                  <option value="ANIMAL_FOOD">Animal Food</option>
                  <option value="MONEY">Money</option>
                  <option value="CLOTHES">Clothes</option>
                  <option value="MEDICINE">Medicine</option>
                  <option value="BLOOD">Blood Donation</option>
                  <option value="EDUCATION">Education</option>
                </select>
              </div>

              {selectedCategory !== 'MONEY' && (
                <div className="form-group mb-0">
                  <label className="form-label font-bold" htmlFor="title">
                    {selectedCategory === 'BLOOD' ? 'Blood Group' : 'Donation Title'}
                  </label>
                  <input 
                    id="title"
                    type="text" 
                    placeholder={selectedCategory === 'BLOOD' ? 'E.g., O+, A-, AB+ etc.' : 'E.g., 50 Lunch Boxes from Event'}
                    className={`form-control focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.title ? 'border-red-500 ring-2 ring-red-100' : ''}`}
                    {...register('title')}
                    aria-invalid={!!errors.title}
                    aria-describedby={errors.title ? 'title-error' : undefined}
                  />
                  {errors.title && (
                    <span id="title-error" className="text-red-500 text-xs mt-1 block font-semibold">{errors.title.message}</span>
                  )}
                </div>
              )}

              {selectedCategory !== 'MONEY' && (
                <div className="form-group mb-0 md:col-span-2">
                  <label className="form-label font-bold" htmlFor="description">Description</label>
                  <textarea 
                    id="description"
                    rows="3"
                    placeholder="Please describe the condition, quantity, brand or cooking details..."
                    className={`form-control resize-none focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.description ? 'border-red-500 ring-2 ring-red-100' : ''}`}
                    {...register('description')}
                    aria-invalid={!!errors.description}
                    aria-describedby={errors.description ? 'desc-error' : undefined}
                  />
                  {errors.description && (
                    <span id="desc-error" className="text-red-500 text-xs mt-1 block font-semibold">{errors.description.message}</span>
                  )}
                </div>
              )}

              {selectedCategory !== 'MONEY' && (
                <div className="form-group mb-0">
                  <label className="form-label font-bold" htmlFor="quantity">Quantity Measure</label>
                  <input 
                    id="quantity"
                    type="text" 
                    placeholder="E.g., 50 boxes, 10 strips, 5 kg"
                    className={`form-control focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.quantity ? 'border-red-500 ring-2 ring-red-100' : ''}`}
                    {...register('quantity')}
                    aria-invalid={!!errors.quantity}
                    aria-describedby={errors.quantity ? 'qty-error' : undefined}
                  />
                  {errors.quantity && (
                    <span id="qty-error" className="text-red-500 text-xs mt-1 block font-semibold">{errors.quantity.message}</span>
                  )}
                </div>
              )}

              {selectedCategory === 'CLOTHES' && (
                <div className="form-group mb-0">
                  <label className="form-label font-bold" htmlFor="size">Size</label>
                  <select 
                    id="size"
                    className={`form-control focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.size ? 'border-red-500' : ''}`}
                    {...register('size')}
                    aria-invalid={!!errors.size}
                    aria-describedby={errors.size ? 'size-error' : undefined}
                  >
                    <option value="">Select Size</option>
                    <option value="S">Small (S)</option>
                    <option value="M">Medium (M)</option>
                    <option value="L">Large (L)</option>
                    <option value="XL">Extra Large (XL)</option>
                  </select>
                  {errors.size && (
                    <span id="size-error" className="text-red-500 text-xs mt-1 block font-semibold">{errors.size.message}</span>
                  )}
                </div>
              )}

              {/* Conditional Fields for food */}
              {(selectedCategory === 'FOOD' || selectedCategory === 'ANIMAL_FOOD') && (
                <>
                  <div className="form-group mb-0 md:col-span-2">
                    <span className="form-label font-bold">Food Type</span>
                    <div className="flex gap-6 mt-2">
                      <label className="flex items-center gap-2 cursor-pointer focus-within:ring-2 focus-within:ring-red-200 rounded px-1">
                        <input 
                          type="radio" 
                          value="Prepared Food" 
                          style={{ accentColor: 'var(--primary)', width: '18px', height: '18px' }}
                          {...register('food_type')}
                        /> 
                        <span className="text-sm text-(--text) font-semibold">Prepared / Cooked Food</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer focus-within:ring-2 focus-within:ring-red-200 rounded px-1">
                        <input 
                          type="radio" 
                          value="Dried/Packaged Food" 
                          style={{ accentColor: 'var(--primary)', width: '18px', height: '18px' }}
                          {...register('food_type')}
                        /> 
                        <span className="text-sm text-(--text) font-semibold">Dried / Packaged Food</span>
                      </label>
                    </div>
                  </div>

                  {foodType === 'Prepared Food' && (
                    <div className="form-group mb-0">
                      <label className="form-label font-bold" htmlFor="preparation_time">Preparation Time</label>
                      <input 
                        id="preparation_time"
                        type="datetime-local" 
                        className="form-control focus:border-red-500 focus:ring-2 focus:ring-red-200"
                        {...register('preparation_time')}
                      />
                    </div>
                  )}
                  <div className="form-group mb-0">
                    <label className="form-label font-bold" htmlFor="expiry_time">Expiry Time</label>
                    <input 
                      id="expiry_time"
                      type="datetime-local" 
                      className={`form-control focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.expiry_time ? 'border-red-500 ring-2 ring-red-100' : ''}`}
                      {...register('expiry_time')}
                      aria-invalid={!!errors.expiry_time}
                      aria-describedby={errors.expiry_time ? 'exp-error' : undefined}
                    />
                    {errors.expiry_time && (
                      <span id="exp-error" className="text-red-500 text-xs mt-1 block font-semibold">{errors.expiry_time.message}</span>
                    )}
                  </div>
                </>
              )}

              {/* Conditional Fields for Medicine */}
              {selectedCategory === 'MEDICINE' && (
                <>
                  <div className="form-group mb-0">
                    <label className="form-label font-bold" htmlFor="batch_number">Batch Number</label>
                    <input 
                      id="batch_number"
                      type="text" 
                      placeholder="E.g., BATCH-123"
                      className="form-control focus:border-red-500 focus:ring-2 focus:ring-red-200"
                      {...register('batch_number')}
                    />
                  </div>
                  <div className="form-group mb-0">
                    <label className="form-label font-bold" htmlFor="expiry_time">Expiry Date</label>
                    <input 
                      id="expiry_time"
                      type="datetime-local" 
                      className={`form-control focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.expiry_time ? 'border-red-500 ring-2 ring-red-100' : ''}`}
                      {...register('expiry_time')}
                      aria-invalid={!!errors.expiry_time}
                      aria-describedby={errors.expiry_time ? 'medexp-error' : undefined}
                    />
                    {errors.expiry_time && (
                      <span id="medexp-error" className="text-red-500 text-xs mt-1 block font-semibold">{errors.expiry_time.message}</span>
                    )}
                  </div>
                </>
              )}

              {/* Conditional Fields for Money */}
              {selectedCategory === 'MONEY' && (
                <div className="md:col-span-2 text-center py-8 border border-teal-200 bg-teal-50 rounded-2xl">
                  <div className="w-16 h-16 bg-white shadow-sm text-teal-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <img src={moneyImg} alt="Money" className="w-8 h-8 object-contain" />
                  </div>
                  <h3 className="text-xl font-bold text-teal-900 mb-2">Dedicated Financial Donations</h3>
                  <p className="text-teal-700 mb-6 max-w-md mx-auto text-sm">
                    We have launched a new, secure portal for all financial contributions. Please use the new page to complete your money donation securely via UPI QR.
                  </p>
                  <button 
                    type="button" 
                    onClick={() => window.location.href='/donate/money'}
                    className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-8 rounded-xl transition-colors shadow-md inline-flex items-center"
                  >
                    Go to Money Donation Page
                  </button>
                </div>
              )}
            </div>

            <div className="pt-6 border-t border-(--border) flex justify-end gap-4">
              <button 
                type="button" 
                onClick={() => {
                  setShowForm(false);
                  reset();
                }}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              {selectedCategory !== 'MONEY' && (
                <button 
                  type="submit" 
                  className="btn btn-primary focus:ring-4 focus:ring-red-300"
                >
                  List Donation <CheckCircle size={18} className="ml-2" />
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* List of Donations */}
      <div className="slide-up mt-8 animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <h3 className="text-2xl font-bold text-(--text) mb-6 flex items-center">
          <span className="w-8 h-0.75 bg-(--primary) rounded-full mr-3 inline-block"></span> 
          Active Listings
        </h3>
        
        {loading ? (
          <SkeletonList items={3} />
        ) : (!Array.isArray(donations) || donations.length === 0) ? (
          <EmptyState 
            title="No donations yet" 
            description="You haven't made any donations yet. Your surplus food, medicine, or clothing can make a world of difference."
            actionText="Make your first donation"
            onAction={() => setShowForm(true)}
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 pb-6">
            {(Array.isArray(donations) ? donations : []).map((donation) => (
              <DonationItem 
                key={donation.id} 
                donation={donation} 
                onCancel={handleCancelListing} 
              />
            ))}
          </div>
        )}
      </div>

      {/* Money Donations List */}
      <div className="slide-up mt-8 animate-fade-in" style={{ animationDelay: '0.3s' }}>
        <h3 className="text-2xl font-bold text-teal-900 mb-6 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center">
              <span className="w-8 h-0.75 bg-teal-500 rounded-full mr-3 inline-block"></span> 
              Financial Contributions
          </div>
          <div className="flex items-center gap-3">
              <input 
                  type="text" 
                  placeholder="Search Ref or TXN ID..." 
                  className="border border-(--border) bg-(--surface) text-(--text) px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-teal-200 outline-none"
                  value={moneySearch}
                  onChange={(e) => { setMoneySearch(e.target.value); setMoneyPage(1); }}
              />
              <select 
                  className="border border-(--border) bg-(--surface) text-(--text) px-3 py-2 rounded-lg text-sm focus:ring-2 focus:ring-teal-200 outline-none"
                  value={moneyStatus}
                  onChange={(e) => { setMoneyStatus(e.target.value); setMoneyPage(1); }}
              >
                  <option value="">All Status</option>
                  <option value="PENDING">Pending</option>
                  <option value="VERIFIED">Verified</option>
                  <option value="REJECTED">Rejected</option>
              </select>
          </div>
        </h3>
        
        {moneyDonations.length === 0 ? (
            <div className="bg-teal-50 border border-teal-100 rounded-2xl p-8 text-center">
                <p className="text-teal-800 font-semibold mb-2">No financial contributions found.</p>
                <button onClick={() => window.location.href='/donate/money'} className="text-teal-600 hover:underline text-sm font-bold">Make a new donation</button>
            </div>
        ) : (
            <>
                <div className="grid grid-cols-1 gap-4">
                {moneyDonations.map(donation => (
                    <MoneyDonationItem key={donation.id} donation={donation} />
                ))}
                </div>
                
                {/* Pagination (Simple) */}
                {moneyTotal > 10 && (
                    <div className="flex justify-center mt-6 gap-2">
                        <button 
                            disabled={moneyPage === 1}
                            onClick={() => setMoneyPage(p => p - 1)}
                            className="px-4 py-2 bg-(--surface-light) border border-(--border) rounded-lg text-sm font-semibold disabled:opacity-50"
                        >
                            Previous
                        </button>
                        <span className="px-4 py-2 font-bold text-(--text-muted)">
                            Page {moneyPage}
                        </span>
                        <button 
                            disabled={moneyDonations.length < 10}
                            onClick={() => setMoneyPage(p => p + 1)}
                            className="px-4 py-2 bg-(--surface-light) border border-(--border) rounded-lg text-sm font-semibold disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                )}
            </>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
