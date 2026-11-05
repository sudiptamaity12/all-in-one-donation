import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { Helmet } from 'react-helmet-async';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { Package, PlusCircle, Clock, ArrowLeft, LogIn, AlertCircle, CheckCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { SkeletonCard } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';

import foodImg from '../assets/food.png';
import animalFoodImg from '../assets/animal_food.png';
import medicineImg from '../assets/medicine.png';
import clothesImg from '../assets/clothes.png';
import moneyImg from '../assets/money.png';
import bloodImg from '../assets/blood.png';
import educationImg from '../assets/education.png';
import qrCodeImg from '../assets/qr_code.png';

// Import background images
import foodBg from '../assets/food_donation_bg.png';
import animalFoodBg from '../assets/animal_food_donation_bg.png';
import medicineBg from '../assets/medicine_donation_bg.png';
import clothesBg from '../assets/clothes_donation_bg.png';
import moneyBg from '../assets/money_donation_bg.png';
import bloodBg from '../assets/blood_donation_bg.png';
import educationBg from '../assets/education_donation_bg.png';

const BANK_DETAILS = {
  accountName: 'GiveHope Foundation',
  accountNumber: '9876543210',
  bankName: 'Global Impact Bank',
  ifscCode: 'GIBN0001234',
  branch: 'Hope City Central',
};

const CATEGORY_CONFIG = {
  FOOD: {
    title: 'Food Donation',
    subtitle: 'Share surplus food with those who need it most. Every meal counts.',
    image: foodImg,
    heroBg: foodBg,
    color: '#E8544E',
    bgTint: 'rgba(232, 84, 78, 0.06)',
  },
  ANIMAL_FOOD: {
    title: 'Animal Food Donation',
    subtitle: 'Help feed stray and shelter animals. They depend on your kindness.',
    image: animalFoodImg,
    heroBg: animalFoodBg,
    color: '#D97706',
    bgTint: 'rgba(217, 119, 6, 0.06)',
  },
  MEDICINE: {
    title: 'Medicine Donation',
    subtitle: 'Donate unused medicines to help those who can\'t afford healthcare.',
    image: medicineImg,
    heroBg: medicineBg,
    color: '#0D9488',
    bgTint: 'rgba(13, 148, 136, 0.06)',
  },
  CLOTHES: {
    title: 'Clothes Donation',
    subtitle: 'Donate clothes you no longer need. Warmth and dignity for everyone.',
    image: clothesImg,
    heroBg: clothesBg,
    color: '#7C3AED',
    bgTint: 'rgba(124, 58, 237, 0.06)',
  },
  MONEY: {
    title: 'Money Donation',
    subtitle: 'Contribute funds to campaigns and causes that create lasting change.',
    image: moneyImg,
    heroBg: moneyBg,
    color: '#059669',
    bgTint: 'rgba(5, 150, 105, 0.06)',
  },
  BLOOD: {
    title: 'Blood Donation',
    subtitle: 'Save lives by donating blood. One donation can save up to three lives.',
    image: bloodImg,
    heroBg: bloodBg,
    color: '#DC2626',
    bgTint: 'rgba(220, 38, 38, 0.06)',
  },
  EDUCATION: {
    title: 'Education Donation',
    subtitle: 'Provide books, pens, and learning materials to students in need.',
    image: educationImg,
    heroBg: educationBg,
    color: '#2563EB',
    bgTint: 'rgba(37, 99, 235, 0.06)',
  },
};

const getDonationSchema = (category) => z.object({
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
  if (category !== 'MONEY') {
    if (!data.title || data.title.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Donation title is required',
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
    if (data.quantity && /^-/.test(data.quantity.trim())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Quantity cannot be negative',
        path: ['quantity'],
      });
    }
  }

  if (['FOOD', 'ANIMAL_FOOD', 'MEDICINE'].includes(category)) {
    if (!data.expiry_time) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Expiry time is required',
        path: ['expiry_time'],
      });
    }
  }

  if (category === 'CLOTHES') {
    if (!data.size) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Size selection is required',
        path: ['size'],
      });
    }
  }

  if (category === 'MONEY') {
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
        message: 'A valid amount greater than 0 is required',
        path: ['amount'],
      });
    }
  }
});

// Memoized donation listing card
const CategoryDonationCard = React.memo(({ donation, categoryColor, categoryImage }) => {
  const getStatusBadge = (status) => {
    switch(status) {
      case 'AVAILABLE': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">Available</span>;
      case 'CLAIMED': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">Claimed</span>;
      case 'COMPLETED': return <span className="px-3 py-1 rounded-full text-xs font-semibold bg-sky-50 text-sky-700 border border-sky-200">Completed</span>;
      default: return null;
    }
  };

  const imageSrc = useMemo(() => {
    const proofImg = donation?.payment_proof_image;
    if (proofImg) {
      return proofImg.startsWith('http') 
        ? proofImg 
        : `${api.defaults.baseURL.replace('/api', '')}${proofImg}`;
    }
    return categoryImage;
  }, [donation, categoryImage]);

  return (
    <div className="fade-in bg-(--surface) rounded-2xl overflow-hidden border border-(--border) shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md flex flex-col h-full">
      {/* Card Image */}
      <div className="h-44 overflow-hidden relative bg-slate-100 shrink-0">
        <img 
          src={imageSrc} 
          alt={donation?.title || 'Donation'} 
          loading="lazy"
          className="w-full h-full object-cover rendering-crisp" 
        />
        <div className="absolute top-3 left-3">
          {getStatusBadge(donation?.status)}
        </div>
      </div>

      {/* Card Content */}
      <div className="flex flex-col grow" style={{ padding: '16px 20px 20px 20px' }}>
        <div className="space-y-3">
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="font-bold uppercase tracking-wider" style={{ color: categoryColor }}>
              {donation?.category ? donation.category.replace('_', ' ') : ''}
            </span>
            {donation?.food_type && (
              <>
                <span className="w-1 h-1 bg-(--border) rounded-full"></span>
                <span className="font-semibold text-(--text-muted)">
                  {donation.food_type}
                </span>
              </>
            )}
            <span className="w-1 h-1 bg-(--border) rounded-full"></span>
            <span className="text-(--text-muted) flex items-center gap-1">
              <Clock size={12} /> {donation?.created_at ? new Date(donation.created_at).toLocaleDateString() : ''}
            </span>
          </div>
          <h4 className="text-lg font-bold text-(--text) truncate">{donation?.title}</h4>
          <p className="text-xs text-(--text-muted) leading-relaxed line-clamp-2">
            {donation?.description}
          </p>
        </div>

        {/* Footer section pushed to bottom */}
        <div className="flex items-center justify-between pt-4 border-t border-(--border) mt-auto h-14 min-h-14 shrink-0">
          <div className="flex items-center gap-1.5 bg-(--surface-light) border border-(--border) px-2.5 py-1.5 rounded-md text-xs font-semibold text-(--text) shrink-0">
            <Package size={14} className="text-(--text-muted)" /> 
            <span className={donation?.category === 'MONEY' ? 'text-emerald-600' : ''}>
              {donation?.category === 'MONEY' ? `$${donation?.amount || 0}` : donation?.quantity}
            </span>
            {donation?.category === 'CLOTHES' && donation?.size && ` (Size: ${donation.size})`}
          </div>

          {donation?.donor_details && (
            <span className="text-xs text-(--text-muted) truncate max-w-30 ml-2 text-right self-center py-1">
              by {donation?.donor_name || donation?.donor_details?.username}
            </span>
          )}
        </div>
      </div>
    </div>
  );
});

const DonationCategory = ({ category }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loginPrompt, setLoginPrompt] = useState(false);
  const config = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.FOOD;

  const { register, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(getDonationSchema(category)),
    defaultValues: {
      title: '', description: '', quantity: '',
      preparation_time: '', expiry_time: '', batch_number: '',
      donor_name: '', donor_address: '', payment_proof_info: '',
      food_type: 'Prepared Food', amount: '', bank_details: '', size: ''
    }
  });

  const foodType = watch('food_type');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/donations/?category=${category}`);
      // Safely handle DRF pagination vs standard list responses
      const data = res.data?.results !== undefined ? res.data.results : res.data;
      setDonations(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Failed to fetch donations", err);
      setError('Failed to load donations from the server. Please try again later.');
      setDonations([]); // Guarantee fallback to array
      toast.error('Failed to fetch donations for this category.');
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onSubmit = useCallback((data) => {
    const formDataPayload = new FormData();
    formDataPayload.append('category', category);

    Object.keys(data).forEach(key => {
      if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
        if (key === 'payment_proof_image' && data[key][0]) {
          formDataPayload.append(key, data[key][0]);
        } else {
          formDataPayload.append(key, data[key]);
        }
      }
    });

    if (category === 'MONEY') {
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
      fetchData();
    }).catch(err => {
      throw err.response?.data?.detail || 'Failed to list donation.';
    });

    toast.promise(submitPromise, {
      loading: 'Posting donation listing...',
      success: 'Donation listed successfully! 🎉',
      error: (err) => err
    });
  }, [category, fetchData, reset]);

  return (
    <div className="space-y-8 pb-12">
      <Helmet>
        <title>{config.title} | GiveHope</title>
        <meta name="description" content={config.subtitle} />
      </Helmet>
      {/* Hero Banner */}
      <div 
        className="slide-up flex flex-col lg:flex-row items-stretch rounded-3xl border border-(--border) overflow-hidden shadow-md"
        style={{
          background: `linear-gradient(135deg, ${config.bgTint} 0%, var(--surface) 100%)`,
          minHeight: '380px',
        }}
      >
        {/* Text Content (Left Side) */}
        <div className="flex-1 lg:flex-[1.2] p-8 md:p-12 flex flex-col justify-center relative z-10">
          <Link to="/" className="text-sm font-semibold text-(--text-muted) flex items-center gap-1.5 mb-6 hover:text-(--primary) transition-colors focus:outline-none focus:ring-2 focus:ring-red-400 rounded">
            <ArrowLeft size={16} /> Back to Categories
          </Link>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-(--text) leading-tight">
            {config.title}
          </h1>
          <p className="text-base md:text-lg text-(--text-muted) mb-8 max-w-xl leading-relaxed">
            {config.subtitle}
          </p>
          <div className="flex flex-col gap-4">
            <div>
              <button 
                onClick={() => {
                  if (!isAuthenticated) {
                    setLoginPrompt(true);
                    return;
                  }
                  setLoginPrompt(false);
                  setShowForm(!showForm);
                }}
                className="btn focus:outline-none focus:ring-4 focus:ring-opacity-50"
                style={{ 
                  background: `linear-gradient(135deg, ${config.color}, ${config.color}ee)`,
                  color: 'white', 
                  boxShadow: `0 8px 25px ${config.color}35`,
                  padding: '0.85rem 2rem', 
                  borderRadius: '12px',
                  fontSize: '1rem',
                  fontWeight: 700
                }}
                aria-expanded={showForm}
              >
                <PlusCircle size={20} className="mr-2 inline animate-pulse" />
                {showForm ? 'Cancel' : `Donate ${config.title.replace(' Donation', '')}`}
              </button>
            </div>

            {/* Login prompt */}
            {loginPrompt && !isAuthenticated && (
              <div className="flex items-center gap-3 bg-red-50/50 border border-red-200 rounded-xl p-4 mt-2 max-w-md animate-fade-in" role="alert">
                <AlertCircle size={20} className="text-red-500 shrink-0" />
                <span className="text-sm text-(--text) font-semibold">Please log in to post a donation.</span>
                <button
                  onClick={() => navigate('/login')}
                  className="btn text-xs font-bold text-white py-2 px-4 rounded-lg ml-auto flex items-center gap-1.5 shrink-0 focus:ring-2 focus:ring-white"
                  style={{ background: config.color }}
                >
                  Login
                </button>
              </div>
            )}
          </div>
        </div>
        
        {/* Image Section */}
        <div 
          className="flex-1 flex items-center justify-center p-8 lg:p-12 relative"
          style={{ background: config.heroBg ? `rgba(0,0,0,0.01)` : config.bgTint }}
        >
          {config.heroBg ? (
            <img 
              src={config.heroBg} 
              alt={config.title}
              loading="lazy"
              className="max-h-64 lg:max-h-full w-full object-contain rounded-2xl shadow-sm"
            />
          ) : (
            <img 
              src={config.image} 
              alt={config.title}
              loading="lazy"
              className="w-4/5 h-4/5 object-contain"
            />
          )}
        </div>
      </div>

      {/* Money Donation Specific Info */}
      {category === 'MONEY' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 slide-up" style={{ animationDelay: '0.1s' }}>
          <div className="glass p-6 md:p-8 rounded-3xl border border-emerald-100">
            <h3 className="text-lg font-bold text-emerald-600 mb-6 flex items-center gap-2">
               Bank Transfer Details
            </h3>
            <div className="space-y-4">
              {[
                { label: 'Account Name', value: BANK_DETAILS.accountName },
                { label: 'Account Number', value: BANK_DETAILS.accountNumber },
                { label: 'Bank Name', value: BANK_DETAILS.bankName },
                { label: 'IFSC Code', value: BANK_DETAILS.ifscCode },
                { label: 'Branch', value: BANK_DETAILS.branch },
              ].map((item, i) => (
                <div key={i} className="flex justify-between pb-3 border-b border-(--border) text-sm">
                  <span className="text-(--text-muted)">{item.label}</span>
                  <span className="font-semibold text-(--text)">{item.value}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs text-(--text-muted) italic">
              Please mention your name/phone in the transfer remarks for easier verification.
            </p>
          </div>

          <div className="glass p-6 md:p-8 rounded-3xl border border-emerald-100 flex flex-col items-center justify-center text-center">
            <h3 className="text-lg font-bold text-emerald-600 mb-4">
               Scan to Donate
            </h3>
            <div className="w-48 h-48 p-4 bg-white rounded-2xl shadow-sm border border-(--border) mb-4">
               <img src={qrCodeImg} alt="Donation QR Code" className="w-full h-full object-contain" />
            </div>
            <p className="text-xs text-(--text-muted)">Supports all major UPI apps and digital wallets.</p>
          </div>
        </div>
      )}

      {/* Donation Form */}
      {showForm && (
        <div className="glass slide-up p-8 rounded-2xl border border-(--border) relative overflow-hidden mt-8" role="dialog" aria-modal="true" aria-labelledby="form-category-title">
          <div className="absolute top-0 left-0 right-0 h-0.75" style={{ background: `linear-gradient(90deg, ${config.color}, ${config.color}88)` }}></div>
          <h2 id="form-category-title" className="text-lg font-bold text-(--text) mb-6 flex items-center gap-2">
            <PlusCircle style={{ color: config.color }} size={22} /> New {config.title}
          </h2>
          
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {category !== 'MONEY' && (
                <div className="form-group mb-0">
                  <label className="form-label font-bold" htmlFor="title">
                    {category === 'BLOOD' ? 'Blood Group' : 'Title'}
                  </label>
                  <input 
                    id="title"
                    type="text" 
                    placeholder={category === 'FOOD' ? '50 lunch boxes' : category === 'CLOTHES' ? '20 winter jackets' : category === 'BLOOD' ? 'O+, A-, AB+ etc.' : 'Describe what you\'re donating'} 
                    className={`form-control focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.title ? 'border-red-500' : ''}`} 
                    {...register('title')}
                    aria-invalid={!!errors.title}
                    aria-describedby={errors.title ? 'title-error' : undefined}
                  />
                  {errors.title && (
                    <span id="title-error" className="text-red-500 text-xs mt-1 block font-semibold">{errors.title.message}</span>
                  )}
                </div>
              )}
              {category !== 'MONEY' && (
                <div className="form-group mb-0">
                  <label className="form-label font-bold" htmlFor="quantity">Quantity</label>
                  <input 
                    id="quantity"
                    type="text" 
                    placeholder="E.g., 50 units, 10 kg" 
                    className={`form-control focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.quantity ? 'border-red-500' : ''}`} 
                    {...register('quantity')}
                    aria-invalid={!!errors.quantity}
                    aria-describedby={errors.quantity ? 'qty-error' : undefined}
                  />
                  {errors.quantity && (
                    <span id="qty-error" className="text-red-500 text-xs mt-1 block font-semibold">{errors.quantity.message}</span>
                  )}
                </div>
              )}
              {category !== 'MONEY' && (
                <div className="form-group mb-0 md:col-span-2">
                  <label className="form-label font-bold" htmlFor="description">Description</label>
                  <textarea 
                    id="description"
                    rows="3" 
                    placeholder="Describe the condition, details, and any special instructions..." 
                    className={`form-control resize-none focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.description ? 'border-red-500' : ''}`} 
                    {...register('description')}
                    aria-invalid={!!errors.description}
                    aria-describedby={errors.description ? 'desc-error' : undefined}
                  />
                  {errors.description && (
                    <span id="desc-error" className="text-red-500 text-xs mt-1 block font-semibold">{errors.description.message}</span>
                  )}
                </div>
              )}

              {(category === 'FOOD' || category === 'ANIMAL_FOOD') && (
                <>
                  <div className="form-group mb-0 md:col-span-2">
                    <span className="form-label font-bold">Food Type</span>
                    <div className="flex gap-6 mt-2">
                      <label className="flex items-center gap-2 cursor-pointer focus-within:ring-2 focus-within:ring-red-200 rounded px-1">
                        <input 
                          type="radio" 
                          value="Prepared Food" 
                          style={{ accentColor: config.color, width: '18px', height: '18px' }}
                          {...register('food_type')}
                        /> 
                        <span className="text-sm text-(--text) font-semibold">Prepared / Cooked Food</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer focus-within:ring-2 focus-within:ring-red-200 rounded px-1">
                        <input 
                          type="radio" 
                          value="Dried/Packaged Food" 
                          style={{ accentColor: config.color, width: '18px', height: '18px' }}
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
                      className={`form-control focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.expiry_time ? 'border-red-500' : ''}`} 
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

              {category === 'MEDICINE' && (
                <>
                  <div className="form-group mb-0">
                    <label className="form-label font-bold" htmlFor="batch_number">Batch Number</label>
                    <input 
                      id="batch_number"
                      type="text" 
                      placeholder="Batch/lot number" 
                      className="form-control focus:border-red-500 focus:ring-2 focus:ring-red-200" 
                      {...register('batch_number')}
                    />
                  </div>
                  <div className="form-group mb-0">
                    <label className="form-label font-bold" htmlFor="expiry_time">Expiry Date</label>
                    <input 
                      id="expiry_time"
                      type="datetime-local" 
                      className={`form-control focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.expiry_time ? 'border-red-500' : ''}`} 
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
              {category === 'CLOTHES' && (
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

              {category === 'MONEY' && (
                <>
                  <div className="form-group mb-0">
                    <label className="form-label font-bold" htmlFor="donor_name">Full Name</label>
                    <input 
                      id="donor_name"
                      type="text" 
                      placeholder="John Doe" 
                      className={`form-control focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.donor_name ? 'border-red-500' : ''}`} 
                      {...register('donor_name')}
                      aria-invalid={!!errors.donor_name}
                      aria-describedby={errors.donor_name ? 'name-error' : undefined}
                    />
                    {errors.donor_name && (
                      <span id="name-error" className="text-red-500 text-xs mt-1 block font-semibold">{errors.donor_name.message}</span>
                    )}
                  </div>
                  <div className="form-group mb-0">
                    <label className="form-label font-bold" htmlFor="amount">Donation Amount ($)</label>
                    <input 
                      id="amount"
                      type="number" 
                      placeholder="0.00" 
                      min="0.01"
                      step="0.01"
                      className={`form-control focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.amount ? 'border-red-500' : ''}`} 
                      {...register('amount')}
                      aria-invalid={!!errors.amount}
                      aria-describedby={errors.amount ? 'amount-error' : undefined}
                    />
                    {errors.amount && (
                      <span id="amount-error" className="text-red-500 text-xs mt-1 block font-semibold">{errors.amount.message}</span>
                    )}
                  </div>
                  <div className="form-group mb-0 md:col-span-2">
                    <label className="form-label font-bold" htmlFor="donor_address">Address</label>
                    <input 
                      id="donor_address"
                      type="text" 
                      placeholder="123 Street, City" 
                      className={`form-control focus:border-red-500 focus:ring-2 focus:ring-red-200 ${errors.donor_address ? 'border-red-500' : ''}`} 
                      {...register('donor_address')}
                      aria-invalid={!!errors.donor_address}
                      aria-describedby={errors.donor_address ? 'addr-error' : undefined}
                    />
                    {errors.donor_address && (
                      <span id="addr-error" className="text-red-500 text-xs mt-1 block font-semibold">{errors.donor_address.message}</span>
                    )}
                  </div>
                  <div className="form-group mb-0 md:col-span-2">
                    <label className="form-label font-bold" htmlFor="bank_details">Bank Details / Remarks (Optional)</label>
                    <input 
                      id="bank_details"
                      type="text" 
                      placeholder="E.g., Sent from my Savings Account" 
                      className="form-control focus:border-red-500 focus:ring-2 focus:ring-red-200" 
                      {...register('bank_details')}
                    />
                  </div>
                  <div className="form-group mb-0 md:col-span-2">
                    <label className="form-label font-bold" htmlFor="payment_proof_image">Payment Proof (Screenshot / Photo)</label>
                    <input 
                      id="payment_proof_image"
                      type="file" 
                      accept="image/*"
                      className="form-control focus:border-red-500" 
                      onChange={e => setValue('payment_proof_image', e.target.files)} 
                    />
                  </div>
                </>
              )}
            </div>

            <div className="pt-6 border-t border-(--border) mt-6 flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn focus:ring-4" style={{ background: `linear-gradient(135deg, ${config.color}, ${config.color}dd)`, color: 'white' }}>
                Submit Donation <CheckCircle size={16} className="ml-2 inline" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Donations List */}
      <div className="slide-up mt-8 animate-fade-in" style={{ animationDelay: '0.15s' }}>
        <h3 className="text-2xl font-bold text-(--text) mb-6 flex items-center">
          <span className="w-6 h-0.75 rounded-full mr-3 inline-block" style={{ background: config.color }}></span>
          Available {config.title.replace(' Donation', '')} Donations
          <span className="ml-3 text-sm font-semibold text-(--text-muted)">
            ({Array.isArray(donations) ? donations.length : 0})
          </span>
        </h3>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-3xl p-12 text-center flex flex-col items-center justify-center shadow-sm">
            <AlertCircle size={40} className="text-red-400 mb-4" />
            <h4 className="text-lg font-bold text-red-800 mb-2">Oops! Something went wrong.</h4>
            <p className="text-red-600 mb-6">{error}</p>
            <button 
              onClick={fetchData} 
              className="px-6 py-2.5 bg-white text-red-700 border border-red-200 font-bold rounded-xl hover:bg-red-50 transition-all shadow-sm flex items-center gap-2 cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : !Array.isArray(donations) || donations.length === 0 ? (
          <EmptyState 
            title={`No ${config.title.replace(' Donation', '').toLowerCase()} donations yet`}
            description="Be the first to contribute! Your donation can make a meaningful difference."
            actionText="Donate Now"
            onAction={() => setShowForm(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {donations.map((donation) => (
              <CategoryDonationCard 
                key={donation.id} 
                donation={donation} 
                categoryColor={config.color} 
                categoryImage={config.image} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DonationCategory;
