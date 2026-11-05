import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MapPin, ShieldCheck, CheckCircle, Package, Clock, CheckSquare, Calendar, AlertCircle, PlusCircle, XCircle, RefreshCw, DollarSign, Activity } from 'lucide-react';
import api from '../services/api';

import VerifiedBadge from '../components/VerifiedBadge';
import foodImg from '../assets/food.png';
import animalFoodImg from '../assets/animal_food.png';
import medicineImg from '../assets/medicine.png';
import clothesImg from '../assets/clothes.png';
import moneyImg from '../assets/money.png';
import bloodImg from '../assets/blood.png';
import educationImg from '../assets/education.png';

const categoryConfig = {
  FOOD: { name: 'Food', color: '#E8544E', image: foodImg },
  ANIMAL_FOOD: { name: 'Animal Food', color: '#D97706', image: animalFoodImg },
  MEDICINE: { name: 'Medicine', color: '#0D9488', image: medicineImg },
  CLOTHES: { name: 'Clothes', color: '#7C3AED', image: clothesImg },
  MONEY: { name: 'Money', color: '#059669', image: moneyImg },
  BLOOD: { name: 'Blood', color: '#DC2626', image: bloodImg },
  EDUCATION: { name: 'Education', color: '#2563EB', image: educationImg },
};

const NGODashboard = () => {
  const navigate = useNavigate();
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [rejectionReason, setRejectionReason] = useState(null);
  
  const [availableDonations, setAvailableDonations] = useState([]);
  const [myClaims, setMyClaims] = useState([]);
  const [myCampaigns, setMyCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Campaign Form State
  const [showCampaignForm, setShowCampaignForm] = useState(false);
  const [campaignData, setCampaignData] = useState({ title: '', description: '', goal_amount: '', image_url: '' });
  const [creatingCampaign, setCreatingCampaign] = useState(false);

  useEffect(() => {
    const checkVerification = async () => {
      try {
        const res = await api.get('/users/ngo/status/');
        const status = res.data?.verification_status;
        const reason = res.data?.rejection_reason;
        
        if (!status || status === 'NOT_SUBMITTED') {
          navigate('/ngo-verification', { replace: true });
          return;
        }
        
        setVerificationStatus(status);
        if (status === 'REJECTED') {
          setRejectionReason(reason);
          setLoading(false);
        } else if (status === 'PENDING') {
          setLoading(false);
        } else if (status === 'VERIFIED') {
          fetchData();
        }
      } catch (err) {
        console.error("Verification check failed:", err);
        navigate('/ngo-verification', { replace: true });
      }
    };
    checkVerification();
  }, [navigate]);

  const fetchData = async () => {
    try {
      const [donationsRes, claimsRes, campaignsRes] = await Promise.all([
        api.get('/donations/'),
        api.get('/donations/claims/').catch(() => ({ data: [] })),
        api.get('/campaigns/').catch(() => ({ data: [] }))
      ]);

      const donationsList = Array.isArray(donationsRes.data) ? donationsRes.data : donationsRes.data?.results || [];
      setAvailableDonations(donationsList.filter(d => d?.status === 'AVAILABLE'));
      const claimsList = Array.isArray(claimsRes.data) ? claimsRes.data : claimsRes.data?.results || [];
      const campaignsList = Array.isArray(campaignsRes.data) ? campaignsRes.data : campaignsRes.data?.results || [];
      setMyClaims(claimsList);
      setMyCampaigns(campaignsList);
    } catch (err) {
      console.error("Failed to fetch NGO data", err);
      toast.error('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async (donationId) => {
    const claimPromise = api.post(`/donations/${donationId}/claim/`, {});
    toast.promise(claimPromise, {
      loading: 'Claiming donation...',
      success: 'Donation claimed successfully! 🚚',
      error: (err) => err.response?.data?.detail || 'Failed to claim donation.'
    });
    try {
      await claimPromise;
      fetchData();
    } catch (err) {
      console.error("Claim failed", err);
    }
  };

  const handleComplete = async (donationId) => {
    const completePromise = api.post(`/donations/${donationId}/complete/`, {});
    toast.promise(completePromise, {
      loading: 'Marking donation as completed...',
      success: 'Donation marked as completed/delivered! 🏁',
      error: 'Failed to complete donation.'
    });
    try {
      await completePromise;
      fetchData();
    } catch (err) {
      console.error("Fulfillment completion failed", err);
    }
  };

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    if (!campaignData.title || !campaignData.description || !campaignData.goal_amount) {
      toast.error('Please fill all required fields');
      return;
    }
    setCreatingCampaign(true);
    try {
      await api.post('/campaigns/', campaignData);
      toast.success('Campaign created successfully! 🎉');
      setShowCampaignForm(false);
      setCampaignData({ title: '', description: '', goal_amount: '', image_url: '' });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to create campaign');
    } finally {
      setCreatingCampaign(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
         <div className="w-10 h-10 border-3 border-(--primary) border-t-transparent rounded-full animate-spin mb-4"></div>
         <p style={{ color: 'var(--text-muted)' }}>Loading dashboard...</p>
      </div>
    );
  }

  // Common Header for all states
  const Header = () => (
    <div className="slide-up">
      <h1 className="text-4xl font-extrabold tracking-tight mb-2 flex items-center gap-3" style={{ color: 'var(--text)' }}>
        <span>NGO <span className="text-gradient">Operations</span></span>
        {verificationStatus === 'VERIFIED' && <VerifiedBadge size={18} />}
      </h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Discover resources and manage your collective impact.</p>
    </div>
  );

  if (verificationStatus === 'PENDING') {
    return (
      <div className="space-y-8 pb-12">
        <Header />
        <div className="glass p-8 rounded-2xl border border-amber-200 bg-amber-50/30 flex flex-col items-center text-center">
          <Clock size={48} className="text-amber-500 mb-4" />
          <h2 className="text-2xl font-bold text-amber-700 mb-2">Verification Pending ⏳</h2>
          <p className="text-amber-600 max-w-lg mb-6">
            Your NGO profile is currently under review by our administration team. You will be able to create campaigns and claim donations once verified.
          </p>
          <button disabled className="btn bg-slate-200 text-slate-400 cursor-not-allowed flex items-center gap-2 px-6">
            <PlusCircle size={20} /> Create Campaign
          </button>
        </div>
      </div>
    );
  }

  if (verificationStatus === 'REJECTED') {
    return (
      <div className="space-y-8 pb-12">
        <Header />
        <div className="glass p-8 rounded-2xl border border-red-200 bg-red-50/30 flex flex-col items-center text-center">
          <XCircle size={48} className="text-red-500 mb-4" />
          <h2 className="text-2xl font-bold text-red-700 mb-2">Verification Rejected ❌</h2>
          <p className="text-red-600 max-w-lg mb-4">
            Unfortunately, your NGO verification request was rejected.
          </p>
          {rejectionReason && (
            <div className="bg-white p-4 rounded-xl border border-red-100 shadow-sm mb-6 w-full max-w-lg text-left">
              <span className="text-xs font-bold uppercase text-red-400 block mb-1">Reason for Rejection</span>
              <p className="text-sm text-(--text)">{rejectionReason}</p>
            </div>
          )}
          <Link to="/ngo-verification" className="btn btn-primary flex items-center gap-2 shadow-md">
            <RefreshCw size={20} /> Resubmit Verification
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      <Header />

      {/* Campaigns Section */}
      <div className="glass slide-up rounded-3xl border border-(--border) overflow-hidden">
        <div className="px-6 py-5 border-b border-(--border) bg-white/40 backdrop-blur-md flex justify-between items-center">
          <div>
            <h3 className="font-bold text-lg flex items-center gap-2.5" style={{ color: 'var(--text)' }}>
              <DollarSign size={24} className="text-amber-500" /> 
              <span>Fundraising Campaigns</span>
            </h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Create and manage financial campaigns.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/ngo/blood-requests" className="btn bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-sm h-10 px-4 flex items-center gap-2 font-bold transition-colors shadow-sm">
              <Activity size={16} /> Blood Requests
            </Link>
            <button 
              onClick={() => setShowCampaignForm(!showCampaignForm)}
              className="btn btn-primary text-sm h-10 px-4"
            >
              {showCampaignForm ? 'Cancel' : <><PlusCircle size={16} className="mr-2"/> Create Campaign</>}
            </button>
          </div>
        </div>

        {showCampaignForm && (
          <div className="p-6 bg-slate-50/50 border-b border-(--border)">
            <form onSubmit={handleCreateCampaign} className="space-y-4 max-w-3xl">
              <div className="form-group mb-0">
                <label className="form-label font-bold">Campaign Title</label>
                <input 
                  type="text" className="form-control focus:border-red-500 focus:ring-2 focus:ring-red-200" placeholder="e.g. Winter Clothing Drive" 
                  value={campaignData.title} onChange={e => setCampaignData({...campaignData, title: e.target.value})} required
                />
              </div>
              <div className="form-group mb-0">
                <label className="form-label font-bold">Description</label>
                <textarea 
                  className="form-control resize-none focus:border-red-500 focus:ring-2 focus:ring-red-200" rows="3" placeholder="Describe the purpose of your campaign..."
                  value={campaignData.description} onChange={e => setCampaignData({...campaignData, description: e.target.value})} required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group mb-0">
                  <label className="form-label font-bold">Goal Amount ($)</label>
                  <input 
                    type="number" className="form-control focus:border-red-500 focus:ring-2 focus:ring-red-200" placeholder="5000" min="1" step="0.01"
                    value={campaignData.goal_amount} onChange={e => setCampaignData({...campaignData, goal_amount: e.target.value})} required
                  />
                </div>
                <div className="form-group mb-0">
                  <label className="form-label font-bold">Cover Image URL (Optional)</label>
                  <input 
                    type="url" className="form-control focus:border-red-500 focus:ring-2 focus:ring-red-200" placeholder="https://example.com/image.jpg"
                    value={campaignData.image_url} onChange={e => setCampaignData({...campaignData, image_url: e.target.value})}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary mt-2" disabled={creatingCampaign}>
                {creatingCampaign ? 'Creating...' : 'Launch Campaign'}
              </button>
            </form>
          </div>
        )}

        <div className="p-6">
          {myCampaigns.length === 0 ? (
            <p className="text-sm text-(--text-muted) italic">No campaigns launched yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myCampaigns.map(camp => (
                <div key={camp.id} className="border border-(--border) p-4 rounded-xl flex gap-4 bg-white items-start shadow-sm">
                  {camp.image_url ? (
                    <img src={camp.image_url} alt={camp.title} className="w-20 h-20 rounded-lg object-cover shrink-0 bg-slate-100" />
                  ) : (
                    <div className="w-20 h-20 rounded-lg bg-amber-50 flex items-center justify-center shrink-0 text-amber-500 border border-amber-100">
                      <DollarSign size={28} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm text-(--text) truncate">{camp.title}</h4>
                    <p className="text-xs text-(--text-muted) line-clamp-2 mt-1 mb-2">{camp.description}</p>
                    <div className="flex justify-between items-center text-xs mb-1">
                      <span className="font-semibold text-emerald-600">Raised: ${camp.raised_amount}</span>
                      <span className="font-semibold text-slate-500">Goal: ${camp.goal_amount}</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, (Number(camp.raised_amount) / Number(camp.goal_amount)) * 100)}%`}}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Available Donations Pool */}
        <div className="glass flex flex-col h-187.5 slide-up rounded-3xl border border-(--border) w-full md:w-[63%]">
          <div className="px-6 py-5 border-b border-(--border) sticky top-0 bg-white/40 backdrop-blur-md z-10 flex flex-col justify-center rounded-t-3xl">
            <h3 className="font-bold text-lg flex items-center gap-2.5" style={{ color: 'var(--text)' }}>
              <MapPin size={24} className="text-(--primary) shrink-0" /> 
              <span>Local Surplus Hub</span>
            </h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
              {availableDonations.length} resources available for immediate claim.
            </p>
          </div>
          
          <div className="overflow-y-auto flex-1 pl-6 pr-8 py-6 space-y-6">
            {availableDonations.length === 0 ? (
              <div className="text-center py-20 px-4">
                 <div className="mx-auto w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4 border border-dashed border-slate-200">
                   <Package className="text-slate-400" size={32} />
                 </div>
                 <p style={{ color: 'var(--text-muted)', maxWidth: '240px', margin: '0 auto' }}>No active surplus donations in your area right now.</p>
              </div>
            ) : (
              availableDonations.map((don, idx) => {
                const config = categoryConfig[don?.category] || categoryConfig.FOOD;
                return (
                  <div key={don?.id || idx} className="fade-in bg-(--surface) border border-(--border) p-6 rounded-2xl shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:border-teal-200 flex flex-col sm:flex-row sm:items-center gap-6 justify-between">
                    <div className="flex flex-col sm:flex-row gap-6 sm:items-center flex-1 min-w-0">
                      <div className="w-28 h-28 rounded-2xl overflow-hidden shrink-0 relative border border-slate-100/80 shadow-sm flex items-center justify-center">
                        <img src={config.image} className="w-full h-full object-cover" alt={don?.category || 'resource'} />
                      </div>
                      
                      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                        <div className="flex justify-between items-center mb-0.5">
                          <span className="text-xs font-bold uppercase tracking-wider" style={{ color: config.color }}>{config.name}</span>
                          <span className="text-xs text-(--text-muted) sm:mr-4">{don?.created_at ? new Date(don.created_at).toLocaleDateString() : ''}</span>
                        </div>
                        <h4 className="font-bold text-lg text-(--text) truncate">{don?.title}</h4>
                        <p className="text-xs text-(--text-muted) line-clamp-2 leading-relaxed">{don?.description}</p>
                        
                        <div className="mt-2 flex flex-wrap gap-2">
                          <div className="bg-(--surface-light) border border-(--border) flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-(--text)">
                            <Package size={13} className="text-slate-400" /> <span>{don?.quantity}</span>
                          </div>
                          {don?.category === 'MEDICINE' && (
                             <div className="bg-emerald-50 text-emerald-700 border border-emerald-100 flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold">
                                <ShieldCheck size={13} /> {don?.expiry_time ? 'Verified' : 'General'}
                             </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="w-full sm:w-auto shrink-0">
                      <button 
                        onClick={() => don?.id && handleClaim(don.id)}
                        className="w-full sm:w-auto px-6 h-11 rounded-xl font-bold text-sm text-white transition-all duration-300 hover:opacity-90 cursor-pointer shadow-sm hover:shadow-md flex items-center justify-center"
                        style={{ background: 'var(--primary)', boxShadow: '0 4px 12px rgba(232, 84, 78, 0.2)' }}
                      >
                        Claim Resource
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* NGO's Claimed Items */}
        <div className="glass flex flex-col h-187.5 slide-up rounded-3xl border border-(--border) w-full md:w-[37%]">
          <div className="px-6 py-5 border-b border-(--border) sticky top-0 bg-white/40 backdrop-blur-md z-10 flex flex-col justify-center rounded-t-3xl">
            <h3 className="font-bold text-lg flex items-center gap-2.5" style={{ color: 'var(--text)' }}>
              <CheckCircle size={24} className="text-emerald-500 shrink-0" /> 
              <span>Active Claims</span>
            </h3>
            <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Your committed distribution queue.</p>
          </div>
          
          <div className="overflow-y-auto flex-1 pl-6 pr-8 py-6 space-y-6">
            {myClaims.length === 0 ? (
              <div className="text-center py-20 px-4">
                <div className="mx-auto w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4 border border-dashed border-slate-200">
                  <Clock className="text-slate-400 shrink-0" size={32} />
                </div>
                <p style={{ color: 'var(--text-muted)', maxWidth: '240px', margin: '0 auto' }}>You haven't claimed any donations yet.</p>
              </div>
            ) : (
              myClaims.map((claim, idx) => {
                const don = claim?.donation_details || {};
                const config = categoryConfig[don?.category] || categoryConfig.FOOD;
                const isCompleted = claim?.status === 'COMPLETED' || don?.status === 'COMPLETED';

                return (
                  <div key={claim?.id || idx} className="fade-in bg-teal-50/20 border border-teal-100 rounded-3xl flex flex-col justify-between shadow-sm hover:shadow-md hover:border-teal-200 transition-all duration-300">
                    <div className="p-6 flex flex-col flex-1 gap-5">
                      <div className="flex justify-between items-center">
                         <div className={`text-xs font-bold px-3 py-1.5 rounded-md uppercase shrink-0 flex items-center gap-1.5 ${isCompleted ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                            {isCompleted ? <CheckCircle size={14} className="text-emerald-700" /> : <Clock size={14} className="text-amber-700" />}
                            <span>{isCompleted ? 'Completed' : 'Assigned (In Transit)'}</span>
                         </div>
                         <div className="flex gap-2 items-center">
                           <span className="text-xs font-mono font-semibold text-teal-800 bg-teal-100 px-2 py-1 rounded">
                             {don?.reference_id}
                           </span>
                           <span className="text-xs text-(--text-muted) font-medium flex items-center gap-1.5">
                              <Calendar size={13} className="text-slate-400" />
                              <span>{claim?.created_at ? new Date(claim.created_at).toLocaleDateString() : ''}</span>
                           </span>
                         </div>
                      </div>
                      
                      <div className="space-y-3 grow">
                        <h4 className="font-bold text-lg text-(--text) leading-snug wrap-break-word">{don?.title || 'Claimed Resource'}</h4>
                        <p className="text-xs text-(--text-muted) leading-relaxed">
                          Category: <span className="font-semibold text-slate-700">{config.name}</span> • Quantity: <span className="font-semibold text-slate-700">{don?.quantity}</span>
                        </p>
                      </div>
                      
                      <div className="flex gap-2">
                        {!isCompleted && don?.id && (
                          <div className="pt-2 flex-1 shrink-0">
                            <button 
                              onClick={() => handleComplete(don.id)}
                              className="w-full h-11 flex items-center justify-center gap-2.5 text-sm font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-5 rounded-xl border border-emerald-100 transition-all duration-300 shadow-sm"
                            >
                              <CheckSquare size={17} className="text-emerald-600" />
                              <span>Complete</span>
                            </button>
                          </div>
                        )}
                        <div className="pt-2 flex-1 shrink-0">
                          <button
                            onClick={() => window.location.href = `/ngo-dashboard/donations/${don.id}`}
                            className="w-full h-11 flex items-center justify-center gap-2.5 text-sm font-bold text-(--primary) border border-(--primary) hover:bg-[rgba(232,84,78,0.05)] px-5 rounded-xl transition-all duration-300 shadow-sm"
                          >
                            <span>Manage / View Details</span>
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="w-full shrink-0 rounded-b-3xl overflow-hidden">
                      <div className={`h-1.5 ${isCompleted ? 'bg-emerald-500' : 'bg-amber-500'} opacity-70`} style={{ width: isCompleted ? '100%' : '50%' }}></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default NGODashboard;
