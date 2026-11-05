import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Droplet, MapPin, Activity, CheckCircle, Search, User as UserIcon, Calendar, Info, Clock, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

import bloodImg from '../assets/blood.png';

const BloodDonation = () => {
  const { isAuthenticated } = useAuth();
  const [profile, setProfile] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [responses, setResponses] = useState([]);
  
  const [profileData, setProfileData] = useState({
    blood_group: 'A+',
    date_of_birth: '',
    gender: 'Male',
    city: '',
    area: '',
    availability_status: 'AVAILABLE'
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      if (isAuthenticated) {
        // Fetch profile
        const profRes = await api.get('/blood-profiles/');
        const profData = Array.isArray(profRes.data) ? profRes.data : (profRes.data?.results || []);
        if (profData.length > 0) {
          setProfile(profData[0]);
          setProfileData({
            blood_group: profData[0].blood_group,
            date_of_birth: profData[0].date_of_birth || '',
            gender: profData[0].gender || 'Male',
            city: profData[0].city,
            area: profData[0].area,
            availability_status: profData[0].availability_status
          });
        }
        
        // Fetch requests (will be filtered by verified and potentially matched in backend)
        const reqRes = await api.get('/blood-requests/');
        setRequests(Array.isArray(reqRes.data) ? reqRes.data : (reqRes.data?.results || []));

        // Fetch my responses
        const respRes = await api.get('/blood-responses/');
        setResponses(Array.isArray(respRes.data) ? respRes.data : (respRes.data?.results || []));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      if (profile) {
        await api.patch(`/blood-profiles/${profile.id}/`, profileData);
        toast.success('Profile updated successfully!');
      } else {
        await api.post('/blood-profiles/', profileData);
        toast.success('Profile created successfully!');
      }
      setShowProfileForm(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save profile.');
    }
  };

  const handleRespond = async (requestId) => {
    try {
      await api.post('/blood-responses/', { blood_request: requestId });
      toast.success('Response submitted successfully! The NGO will contact you.');
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to submit response.');
    }
  };

  const getUrgencyBadge = (urgency) => {
    switch(urgency) {
      case 'NORMAL': return <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Normal</span>;
      case 'URGENT': return <span className="bg-orange-100 text-orange-800 px-2 py-0.5 rounded text-[10px] font-bold uppercase">Urgent</span>;
      case 'EMERGENCY': return <span className="bg-red-500 text-white px-2 py-0.5 rounded text-[10px] font-bold uppercase animate-pulse">Emergency</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <Helmet>
        <title>Blood Donation | GiveHope</title>
      </Helmet>
      
      {/* Hero Section */}
      <div className="slide-up flex flex-col lg:flex-row items-stretch rounded-3xl border border-(--border) overflow-hidden shadow-md" style={{ background: 'linear-gradient(135deg, rgba(220, 38, 38, 0.06) 0%, var(--surface) 100%)', minHeight: '380px' }}>
        <div className="flex-1 lg:flex-[1.2] p-8 md:p-12 flex flex-col justify-center relative z-10">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 text-(--text) leading-tight">
            Blood Donation
          </h1>
          <p className="text-base md:text-lg text-(--text-muted) mb-6 max-w-xl leading-relaxed">
            Your one donation can help save lives. Become a donor and respond to verified requests in your area.
          </p>
          <div className="bg-red-50/50 border border-red-200 rounded-xl p-4 mb-6 max-w-xl text-sm text-red-800 flex items-start gap-3">
            <Info className="text-red-600 shrink-0 mt-0.5" size={18} />
            <div>
              <strong>Medical Disclaimer:</strong> This system provides preliminary matching to facilitate communication. Final blood compatibility and donor eligibility must be confirmed by authorized medical professionals at the hospital/blood bank.
            </div>
          </div>
          <div>
            {isAuthenticated ? (
               <button onClick={() => setShowProfileForm(!showProfileForm)} className="btn text-white px-6 py-3 rounded-xl font-bold shadow-md hover:shadow-lg transition-all" style={{ background: '#DC2626' }}>
                  {profile ? 'Update Donor Profile' : 'Become a Blood Donor'}
               </button>
            ) : (
               <div className="text-sm font-bold text-red-600 bg-white inline-block px-4 py-2 rounded-lg border border-red-200 shadow-sm">
                 Please log in to become a donor or view requests.
               </div>
            )}
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center p-8 relative hidden lg:flex">
          <img src={bloodImg} alt="Blood Donation" className="w-2/3 object-contain drop-shadow-xl" />
        </div>
      </div>

      {/* Profile Form */}
      {showProfileForm && (
        <div className="glass slide-up p-8 rounded-2xl border border-(--border) relative overflow-hidden mt-8">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-red-700">
            <UserIcon size={24} /> {profile ? 'Update Your Profile' : 'Donor Profile Setup'}
          </h2>
          <form onSubmit={handleProfileSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl">
            <div className="form-group mb-0">
              <label className="form-label font-bold">Blood Group</label>
              <select className="form-control focus:border-red-500 focus:ring-red-200" value={profileData.blood_group} onChange={e => setProfileData({...profileData, blood_group: e.target.value})}>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(bg => <option key={bg} value={bg}>{bg}</option>)}
              </select>
            </div>
            <div className="form-group mb-0">
              <label className="form-label font-bold">Date of Birth</label>
              <input type="date" className="form-control focus:border-red-500 focus:ring-red-200" value={profileData.date_of_birth} onChange={e => setProfileData({...profileData, date_of_birth: e.target.value})} required />
            </div>
            <div className="form-group mb-0">
              <label className="form-label font-bold">City</label>
              <input type="text" className="form-control focus:border-red-500 focus:ring-red-200" value={profileData.city} onChange={e => setProfileData({...profileData, city: e.target.value})} required />
            </div>
            <div className="form-group mb-0">
              <label className="form-label font-bold">Area</label>
              <input type="text" className="form-control focus:border-red-500 focus:ring-red-200" value={profileData.area} onChange={e => setProfileData({...profileData, area: e.target.value})} required />
            </div>
            <div className="form-group mb-0">
              <label className="form-label font-bold">Availability Status</label>
              <select className="form-control focus:border-red-500 focus:ring-red-200" value={profileData.availability_status} onChange={e => setProfileData({...profileData, availability_status: e.target.value})}>
                <option value="AVAILABLE">Available</option>
                <option value="UNAVAILABLE">Temporarily Unavailable</option>
              </select>
            </div>
            <div className="col-span-full mt-4 flex gap-3">
              <button type="submit" className="btn text-white px-6 rounded-lg font-bold" style={{ background: '#DC2626' }}>Save Profile</button>
              <button type="button" onClick={() => setShowProfileForm(false)} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Main Content Areas */}
      {isAuthenticated && profile && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          {/* Active Requests List */}
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-2xl font-bold flex items-center gap-2 text-(--text)">
              <Search className="text-red-500" /> Compatible Requests Near You
            </h3>
            
            {loading ? (
               <div className="p-12 flex justify-center"><Activity className="animate-spin text-red-400" size={32} /></div>
            ) : requests.length === 0 ? (
               <div className="glass p-12 text-center rounded-2xl border border-(--border)">
                 <CheckCircle className="mx-auto text-emerald-400 mb-4" size={48} />
                 <h4 className="font-bold text-lg text-slate-700">No urgent requests found</h4>
                 <p className="text-slate-500 text-sm">We couldn't find any verified requests matching your blood type right now.</p>
               </div>
            ) : (
               <div className="space-y-4">
                 {requests.map(req => {
                   const hasResponded = responses.some(r => r.blood_request === req.id);
                   return (
                   <div key={req.id} className="glass p-5 rounded-2xl border border-(--border) shadow-sm flex flex-col sm:flex-row gap-5 items-start sm:items-center hover:shadow-md transition-all">
                     <div className="w-16 h-16 shrink-0 bg-red-100 rounded-2xl flex items-center justify-center font-extrabold text-2xl text-red-600 shadow-inner">
                       {req.blood_group}
                     </div>
                     <div className="flex-1 min-w-0">
                       <div className="flex items-center gap-2 mb-1">
                         <h4 className="font-bold text-lg text-(--text) truncate">{req.required_units} Units Required</h4>
                         {getUrgencyBadge(req.urgency)}
                       </div>
                       <p className="text-sm text-slate-600 flex items-center gap-1.5 mb-1"><MapPin size={14}/> {req.hospital_name} - {req.area}, {req.city}</p>
                       <p className="text-xs text-slate-500 flex items-center gap-1.5"><Clock size={12}/> Required by: {new Date(req.required_by).toLocaleString()}</p>
                     </div>
                     <div className="shrink-0 w-full sm:w-auto mt-3 sm:mt-0">
                       <button 
                         onClick={() => handleRespond(req.id)}
                         disabled={hasResponded || profile.availability_status !== 'AVAILABLE'}
                         className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 transition-all ${
                           hasResponded ? 'bg-slate-400 cursor-not-allowed' : 
                           profile.availability_status !== 'AVAILABLE' ? 'bg-amber-400 cursor-not-allowed' :
                           'bg-red-600 hover:bg-red-700 shadow-sm'
                         }`}
                       >
                         {hasResponded ? <><CheckCircle size={16}/> Responded</> : 'Respond'}
                       </button>
                     </div>
                   </div>
                 )})}
               </div>
            )}
          </div>

          {/* History Sidebar */}
          <div className="space-y-6">
            <h3 className="text-2xl font-bold flex items-center gap-2 text-(--text)">
              <Clock className="text-slate-500" /> Your History
            </h3>
            
            <div className="glass rounded-2xl border border-(--border) overflow-hidden">
               {responses.length === 0 ? (
                 <div className="p-8 text-center text-slate-500 text-sm">
                   You haven't responded to any requests yet.
                 </div>
               ) : (
                 <div className="divide-y divide-slate-100">
                   {responses.map(resp => (
                     <div key={resp.id} className="p-4 bg-white/50 hover:bg-white transition-colors">
                       <div className="flex justify-between items-start mb-2">
                         <span className="font-bold text-sm">{resp.blood_request_details?.blood_group} Donation</span>
                         <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">{resp.status}</span>
                       </div>
                       <p className="text-xs text-slate-500 mb-1 line-clamp-1">{resp.blood_request_details?.hospital_name}</p>
                       <p className="text-[10px] text-slate-400">{new Date(resp.responded_at).toLocaleDateString()}</p>
                     </div>
                   ))}
                 </div>
               )}
            </div>
            
            <div className="bg-red-50 p-5 rounded-2xl border border-red-100">
               <h4 className="font-bold text-red-800 flex items-center gap-2 mb-2"><Activity size={18}/> Preliminary Eligibility Check</h4>
               <ul className="text-xs text-red-700 space-y-2 list-disc pl-4">
                 <li>Must be feeling generally healthy and well.</li>
                 <li>Must weigh at least 50 kg (varies by region).</li>
                 <li>Must be between 18 and 65 years old.</li>
                 <li>No recent tattoos, piercings, or major surgeries.</li>
               </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BloodDonation;
