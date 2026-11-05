import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { CreditCard, CheckCircle, Image as ImageIcon, Upload, Info, Copy, Download, Trash2, ShieldCheck } from 'lucide-react';
// We'll use a local fallback if payment API is slow
import upiQrFallback from '../assets/qr_code.png'; 

const formSchema = z.object({
  donor_name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Valid phone number is required'),
  amount: z.string().min(1, 'Amount is required').refine(val => !isNaN(Number(val)) && Number(val) > 0, {
    message: 'Amount must be greater than 0'
  }),
});

const PREDEFINED_AMOUNTS = ['100', '250', '500', '1000', '2500', '5000'];

const MoneyDonation = () => {
  const { user, isAuthenticated } = useAuth();
  const [config, setConfig] = useState(null);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [step, setStep] = useState(1);
  const [selectedAmount, setSelectedAmount] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState(null);
  const [transactionId, setTransactionId] = useState('');
  const [note, setNote] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      donor_name: user?.username || '',
      email: user?.email || '',
      phone: user?.phone || '',
      amount: '',
    }
  });

  const amountValue = watch('amount');

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const res = await api.get('/payment-config/');
        if (res.data && res.data.length > 0) {
          setConfig(res.data[0]);
        }
      } catch (err) {
        console.error("Failed to load payment config", err);
      } finally {
        setLoadingConfig(false);
      }
    };
    fetchConfig();
  }, []);

  const handleAmountSelect = (amt) => {
    setSelectedAmount(amt);
    setValue('amount', amt, { shouldValidate: true });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size exceeds 5MB limit.');
        return;
      }
      if (!['image/jpeg', 'image/png', 'application/pdf'].includes(file.type)) {
        toast.error('Only JPG, PNG, and PDF files are allowed.');
        return;
      }
      setScreenshot(file);
      if (file.type.startsWith('image/')) {
        setScreenshotPreview(URL.createObjectURL(file));
      } else {
        setScreenshotPreview(null); // For PDF
      }
    }
  };

  const removeScreenshot = () => {
    setScreenshot(null);
    setScreenshotPreview(null);
  };

  const onProceedToPayment = () => {
    if (config && !config.enable_donations) {
      toast.error('Financial donations are currently disabled by the administration.');
      return;
    }
    setStep(2);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('UPI ID copied to clipboard!');
  };

  const downloadQR = () => {
    const link = document.createElement('a');
    link.href = config?.qr_code_image || upiQrFallback;
    link.download = 'GiveHope_UPI_QR.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const onSubmitDonation = async () => {
    if (!screenshot) {
      toast.error('Please upload your payment screenshot.');
      return;
    }
    if (!termsAccepted) {
      toast.error('Please accept the terms and conditions to proceed.');
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('donor_name', watch('donor_name'));
    formData.append('email', watch('email'));
    formData.append('phone', watch('phone'));
    formData.append('amount', watch('amount'));
    formData.append('payment_screenshot', screenshot);
    if (transactionId.trim()) formData.append('transaction_id', transactionId.trim());
    if (note.trim()) formData.append('note', note.trim());

    try {
      await api.post('/money-donations/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setStep(3);
      toast.success('Donation submitted successfully!');
    } catch (err) {
      console.error(err);
      if (err.response?.data?.transaction_id) {
          toast.error(err.response.data.transaction_id[0]);
      } else {
          toast.error(err.response?.data?.detail || 'Failed to submit donation. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-(--background) pb-12">
      <Helmet><title>Support Our Mission | GiveHope Financial Donations</title></Helmet>

      {/* Hero Section */}
      <div className="relative bg-teal-900 overflow-hidden py-16">
        <div className="absolute inset-0 z-0 opacity-20">
           <div className="w-full h-full bg-[radial-gradient(ellipse_at_center,var(--tw-gradient-stops))] from-teal-700 via-teal-900 to-black"></div>
        </div>
        <div className="container mx-auto px-6 relative z-10 text-center max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
            Support Our Mission
          </h1>
          <p className="text-lg text-teal-100 leading-relaxed font-medium">
            Your generous financial contributions enable us to provide food, life-saving medicine, warm clothing, and emergency support to communities in critical need. Every rupee counts.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 md:px-6 mt-12 max-w-5xl">
        {!loadingConfig && config && !config.enable_donations && (
           <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 text-center font-semibold">
              Financial donations are currently paused by the administration. Thank you for your support.
           </div>
        )}

        <div className="bg-(--surface) rounded-3xl shadow-xl border border-(--border) overflow-hidden transition-all duration-500 glass">
          
          {/* STEP 1: Details */}
          {step === 1 && (
            <div className="p-6 md:p-12 animate-fade-in">
              <h2 className="text-2xl font-bold text-(--text) mb-8 flex items-center gap-3">
                <span className="bg-teal-100 text-teal-700 w-8 h-8 rounded-full flex items-center justify-center text-sm">1</span>
                Donation Details
              </h2>
              
              <form onSubmit={handleSubmit(onProceedToPayment)} className="space-y-8">
                {/* Amount Selection */}
                <div>
                  <label className="block text-sm font-bold text-(--text) mb-4">Select Donation Amount (₹)</label>
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-3 mb-4">
                    {PREDEFINED_AMOUNTS.map(amt => (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => handleAmountSelect(amt)}
                        className={`py-3 rounded-xl font-bold text-sm transition-all duration-300 border-2 ${selectedAmount === amt ? 'bg-teal-600 text-white border-teal-600 shadow-md transform scale-105' : 'bg-(--surface-light) text-(--text) border-(--border) hover:border-teal-400'}`}
                      >
                        ₹{amt}
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-(--text-muted) font-bold">₹</span>
                    <input 
                      type="number" 
                      placeholder="Custom Amount"
                      className={`w-full pl-10 pr-4 py-3 bg-(--surface-light) border rounded-xl focus:ring-2 focus:ring-teal-200 outline-none transition-all ${errors.amount ? 'border-red-500' : 'border-(--border)'}`}
                      {...register('amount')}
                      onChange={(e) => {
                        setSelectedAmount('');
                        setValue('amount', e.target.value, { shouldValidate: true });
                      }}
                    />
                  </div>
                  {errors.amount && <p className="text-red-500 text-xs mt-2 font-semibold">{errors.amount.message}</p>}
                </div>

                <hr className="border-(--border)" />

                {/* Personal Details */}
                <div>
                  <h3 className="text-lg font-bold text-(--text) mb-4">Your Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-bold text-(--text-muted) mb-2">Full Name</label>
                      <input 
                        type="text" 
                        className={`w-full px-4 py-3 bg-(--surface-light) border rounded-xl outline-none focus:ring-2 focus:ring-teal-200 ${errors.donor_name ? 'border-red-500' : 'border-(--border)'}`}
                        {...register('donor_name')}
                      />
                      {errors.donor_name && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.donor_name.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-(--text-muted) mb-2">Email Address</label>
                      <input 
                        type="email" 
                        className={`w-full px-4 py-3 bg-(--surface-light) border rounded-xl outline-none focus:ring-2 focus:ring-teal-200 ${errors.email ? 'border-red-500' : 'border-(--border)'}`}
                        {...register('email')}
                      />
                      {errors.email && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.email.message}</p>}
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-bold text-(--text-muted) mb-2">Phone Number</label>
                      <input 
                        type="tel" 
                        className={`w-full px-4 py-3 bg-(--surface-light) border rounded-xl outline-none focus:ring-2 focus:ring-teal-200 ${errors.phone ? 'border-red-500' : 'border-(--border)'}`}
                        {...register('phone')}
                      />
                      {errors.phone && <p className="text-red-500 text-xs mt-1 font-semibold">{errors.phone.message}</p>}
                    </div>
                  </div>
                </div>

                <div className="pt-6 text-center">
                  <button type="submit" disabled={!loadingConfig && config && !config.enable_donations} className="bg-teal-600 disabled:bg-slate-400 hover:bg-teal-700 text-white font-bold py-4 px-12 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 w-full md:w-auto text-lg">
                    Proceed to Donate ₹{amountValue || '0'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* STEP 2: Payment & Verification */}
          {step === 2 && (
            <div className="p-6 md:p-12 animate-fade-in">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-(--text) flex items-center gap-3">
                  <span className="bg-teal-100 text-teal-700 w-8 h-8 rounded-full flex items-center justify-center text-sm">2</span>
                  Complete Payment
                </h2>
                <button onClick={() => setStep(1)} className="text-sm font-semibold text-teal-600 hover:underline">
                  Back to Details
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
                {/* QR Code Section */}
                <div className="bg-(--surface-light) p-6 md:p-8 rounded-3xl border border-(--border) flex flex-col items-center shadow-inner relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-2 bg-linear-to-r from-teal-400 to-emerald-500"></div>
                  
                  <div className="w-full bg-teal-50 border border-teal-200 rounded-xl p-4 mb-6">
                    <h3 className="text-lg font-bold text-teal-900 mb-1 text-center">Payment Summary</h3>
                    <div className="flex justify-between items-center text-teal-800">
                        <span>Amount:</span>
                        <span className="font-bold text-xl">₹{amountValue}</span>
                    </div>
                  </div>

                  <h3 className="text-xl font-bold text-(--text) mb-2 text-center">Pay using any UPI App</h3>
                  <div className="flex gap-2 justify-center mb-6 text-(--text-muted) text-sm">
                    GPay • PhonePe • Paytm • Navi
                  </div>

                  {loadingConfig ? (
                    <div className="w-64 h-64 bg-slate-200 animate-pulse rounded-2xl mb-6"></div>
                  ) : (
                    <div className="bg-white p-4 rounded-2xl shadow-md mb-6 inline-block">
                      <img 
                        src={config?.qr_code_image || upiQrFallback} 
                        alt="UPI QR Code" 
                        className="w-56 h-56 object-contain"
                        onError={(e) => {
                          e.target.onerror = null; 
                          e.target.src = 'https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg'; // Safe fallback
                        }}
                      />
                    </div>
                  )}

                  <div className="flex justify-center mb-6 w-full">
                     <button onClick={downloadQR} className="flex items-center gap-2 text-teal-600 font-semibold hover:text-teal-700 hover:bg-teal-50 px-4 py-2 rounded-lg transition-colors border border-transparent hover:border-teal-200">
                         <Download size={18} /> Download QR Code
                     </button>
                  </div>

                  <div className="text-center w-full space-y-4">
                    <div>
                        <p className="text-sm text-(--text-muted) uppercase tracking-wide font-bold mb-1">UPI ID</p>
                        <div className="flex items-center justify-center gap-2">
                            <p className="text-lg font-mono font-bold text-(--text) bg-(--surface) py-2 px-4 rounded-lg border border-(--border) select-all">
                            {config?.upi_id || '7872884308@nves'}
                            </p>
                            <button onClick={() => copyToClipboard(config?.upi_id || '7872884308@nves')} className="p-2 bg-(--surface-light) border border-(--border) rounded-lg hover:bg-teal-50 hover:text-teal-600 transition-colors tooltip-trigger" aria-label="Copy UPI ID">
                                <Copy size={20} />
                            </button>
                        </div>
                    </div>
                    
                    <div>
                        <p className="text-sm text-(--text-muted) uppercase tracking-wide font-bold mb-1">Account Holder</p>
                        <p className="text-lg font-bold text-(--text)">
                        {config?.account_holder_name || 'SUDIPTA MAITI'}
                        </p>
                    </div>

                    {config?.bank_name && (
                        <div>
                            <p className="text-sm text-(--text-muted) uppercase tracking-wide font-bold mb-1">Bank Name</p>
                            <p className="text-md font-semibold text-(--text)">
                            {config.bank_name}
                            </p>
                        </div>
                    )}
                  </div>

                  {config?.payment_instructions && (
                      <div className="mt-6 w-full bg-blue-50 border border-blue-200 p-4 rounded-xl text-blue-800 text-sm">
                          <strong className="block mb-1">Instructions:</strong>
                          <p className="whitespace-pre-wrap">{config.payment_instructions}</p>
                      </div>
                  )}
                </div>

                {/* Upload Section */}
                <div className="flex flex-col">
                  <div className="mb-6 bg-teal-50 border border-teal-200 p-4 rounded-xl flex items-start gap-3 shadow-sm">
                    <Info className="text-teal-600 shrink-0 mt-0.5" size={20} />
                    <p className="text-sm text-teal-800 font-medium leading-relaxed">
                      Please scan the QR code and complete your payment. Once done, provide the transaction ID and upload a screenshot of the success screen for verification.
                    </p>
                  </div>

                  <div className="space-y-6 grow">
                      <div>
                          <label className="block text-sm font-bold text-(--text) mb-2">Transaction ID (Optional but recommended)</label>
                          <input 
                            type="text" 
                            placeholder="e.g. 123456789012"
                            value={transactionId}
                            onChange={(e) => setTransactionId(e.target.value)}
                            className="w-full px-4 py-3 bg-(--surface-light) border border-(--border) rounded-xl outline-none focus:ring-2 focus:ring-teal-200"
                          />
                      </div>

                      <div>
                          <label className="block text-sm font-bold text-(--text) mb-2">Optional Note</label>
                          <textarea 
                            placeholder="Add a message with your donation..."
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            rows="2"
                            className="w-full px-4 py-3 bg-(--surface-light) border border-(--border) rounded-xl outline-none focus:ring-2 focus:ring-teal-200 resize-none"
                          />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-(--text) mb-3">Upload Payment Screenshot <span className="text-red-500">*</span></label>
                        {!screenshotPreview ? (
                            <label className="border-2 border-dashed border-(--border) hover:border-teal-400 bg-(--surface-light) rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer transition-colors group">
                                <input type="file" className="hidden" accept="image/jpeg,image/png,application/pdf" onChange={handleFileChange} />
                                <div className="w-16 h-16 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                    <Upload size={28} />
                                </div>
                                <p className="text-(--text) font-bold text-center">Click to browse or drag and drop</p>
                                <p className="text-(--text-muted) text-sm mt-1">JPG, PNG, or PDF (Max. 5MB)</p>
                            </label>
                        ) : (
                            <div className="relative border border-(--border) rounded-2xl p-4 bg-(--surface-light) flex flex-col items-center">
                                <img src={screenshotPreview} alt="Preview" className="h-48 mx-auto object-contain rounded-lg shadow-sm mb-4" />
                                <div className="flex gap-4">
                                    <label className="cursor-pointer bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-2 px-4 rounded-lg transition-colors text-sm">
                                        Change
                                        <input type="file" className="hidden" accept="image/jpeg,image/png,application/pdf" onChange={handleFileChange} />
                                    </label>
                                    <button onClick={removeScreenshot} className="flex items-center gap-1 bg-red-100 hover:bg-red-200 text-red-600 font-semibold py-2 px-4 rounded-lg transition-colors text-sm">
                                        <Trash2 size={16}/> Remove
                                    </button>
                                </div>
                            </div>
                        )}
                        {!screenshotPreview && screenshot && (
                          <div className="mt-3 p-3 bg-emerald-50 border border-emerald-200 rounded-lg flex items-center justify-between">
                            <p className="text-sm text-emerald-700 font-semibold flex items-center gap-2">
                                <CheckCircle size={16} /> {screenshot.name}
                            </p>
                            <button onClick={removeScreenshot} className="text-red-500 hover:text-red-700"><Trash2 size={18}/></button>
                          </div>
                        )}
                      </div>

                      <div className="flex items-start gap-3 mt-4">
                          <input 
                             type="checkbox" 
                             id="terms" 
                             checked={termsAccepted}
                             onChange={(e) => setTermsAccepted(e.target.checked)}
                             className="mt-1 w-5 h-5 text-teal-600 rounded border-gray-300 focus:ring-teal-500"
                          />
                          <label htmlFor="terms" className="text-sm text-(--text-muted) select-none">
                              I confirm that the payment of ₹{amountValue} has been successfully completed and the screenshot provided is authentic. I understand my donation will be verified by the admin team.
                          </label>
                      </div>
                  </div>

                  <div className="pt-6">
                    <button 
                        onClick={onSubmitDonation} 
                        disabled={isSubmitting || !screenshot || !termsAccepted}
                        className="bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 w-full text-lg flex justify-center items-center gap-2"
                    >
                        {isSubmitting ? (
                        <span className="flex items-center gap-2">
                            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            Submitting Verification...
                        </span>
                        ) : (
                        <>Submit for Verification <ShieldCheck size={20} /></>
                        )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Success */}
          {step === 3 && (
            <div className="p-12 md:p-20 text-center animate-fade-in flex flex-col items-center">
              <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-6">
                <CheckCircle size={48} />
              </div>
              <h2 className="text-3xl font-extrabold text-(--text) mb-4">Thank You for Your Generosity!</h2>
              <p className="text-lg text-(--text-muted) max-w-xl mx-auto mb-8 leading-relaxed">
                Your donation of ₹{amountValue} has been submitted successfully and is currently pending verification. We will notify you via email once it has been verified by our team.
              </p>
              
              <div className="flex flex-wrap gap-4 justify-center">
                {isAuthenticated && (
                  <button onClick={() => window.location.href='/dashboard'} className="bg-(--surface-light) hover:bg-slate-200 border border-(--border) text-(--text) font-bold py-3 px-6 rounded-xl transition-colors">
                    Go to Dashboard
                  </button>
                )}
                <button onClick={() => { setStep(1); reset(); setScreenshot(null); setScreenshotPreview(null); setTransactionId(''); setNote(''); setTermsAccepted(false); }} className="bg-teal-600 hover:bg-teal-700 text-white font-bold py-3 px-6 rounded-xl transition-colors shadow-md">
                  Make Another Donation
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default MoneyDonation;
