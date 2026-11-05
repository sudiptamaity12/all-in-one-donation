import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Package, Calendar, ArrowLeft, Truck, MapPin, Phone, User, CheckSquare, XCircle, RefreshCw } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { SkeletonList } from '../components/Skeleton';
import DonationTimeline from '../components/DonationTimeline';
import DonationChat from '../components/DonationChat';
import PickupScheduleModal from '../components/PickupScheduleModal';

const NGODonationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [donation, setDonation] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPickupModal, setShowPickupModal] = useState(false);

  const fetchDetails = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get(`/donations/${id}/`);
      setDonation(res.data);
      
      try {
        const logsRes = await api.get(`/donations/${id}/logs/`);
        setLogs(logsRes.data?.results || logsRes.data || []);
      } catch (logErr) {
        console.warn("Could not fetch logs", logErr);
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setError('You do not have permission to access this donation.');
      } else if (err.response?.status === 404) {
        setError('Donation not found.');
      } else {
        setError('Failed to load donation details.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleSchedulePickup = async (pickupData) => {
    try {
      await api.post(`/donations/${id}/schedule_pickup/`, pickupData);
      toast.success('Pickup scheduled successfully!');
      setShowPickupModal(false);
      fetchDetails(); // refresh data
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to schedule pickup.');
    }
  };

  const handleCompletePickup = async () => {
    if (!window.confirm("Are you sure you want to mark this pickup as completed?")) return;
    try {
      await api.post(`/donations/${id}/complete_pickup/`);
      toast.success('Pickup marked as completed!');
      fetchDetails();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to complete pickup.');
    }
  };

  const handleCancelPickup = async () => {
    if (!window.confirm("Are you sure you want to cancel this pickup?")) return;
    try {
      await api.post(`/donations/${id}/cancel_pickup/`);
      toast.success('Pickup cancelled!');
      fetchDetails();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to cancel pickup.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-8 pb-12 pt-8">
        <SkeletonList items={2} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-8 pb-12 pt-8">
        <div className="bg-red-50 border border-red-200 text-red-700 p-8 rounded-2xl text-center">
          <h2 className="text-2xl font-bold mb-4">{error}</h2>
          <button 
            onClick={() => navigate('/ngo-dashboard')}
            className="btn btn-primary"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!donation) return null;

  return (
    <div className="space-y-8 pb-12 pt-4">
      <Helmet>
        <title>Manage Donation | GiveHope NGO</title>
      </Helmet>
      
      <button 
        onClick={() => navigate('/ngo-dashboard')}
        className="flex items-center gap-2 text-(--text-muted) hover:text-(--text) font-semibold transition-colors"
      >
        <ArrowLeft size={18} /> Back to Dashboard
      </button>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:w-2/3 space-y-6">
          {/* Main Donation Info */}
          <div className="bg-(--surface) p-8 rounded-3xl border border-(--border) shadow-sm">
            <div className="flex justify-between items-start mb-6 flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-(--primary) bg-red-50 px-2 py-1 rounded">
                    {donation.category.replace('_', ' ')}
                  </span>
                  <span className="text-sm font-mono font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">
                    Ref: {donation.reference_id}
                  </span>
                </div>
                <h1 className="text-3xl font-bold text-(--text)">{donation.title}</h1>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold bg-slate-100 px-4 py-2 rounded-xl text-slate-700 mb-2">
                  Donation: <span className="text-(--primary)">{donation.status}</span>
                </div>
              </div>
            </div>

            <p className="text-(--text-muted) leading-relaxed mb-6 whitespace-pre-wrap">
              {donation.description}
            </p>

            <div className="grid grid-cols-2 gap-4 pt-6 border-t border-(--border)">
              <div className="flex items-start gap-3">
                <Package className="text-slate-400 mt-0.5" size={20} />
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Quantity</p>
                  <p className="font-semibold text-(--text)">{donation.quantity}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Donor Info (Authorized) */}
          <div className="bg-(--surface) p-8 rounded-3xl border border-(--border) shadow-sm">
            <h3 className="text-xl font-bold text-(--text) mb-6 flex items-center gap-2">
              <User className="text-(--primary)" /> Donor Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">Name</p>
                <p className="font-semibold text-slate-800">{donation.donor_name || 'Anonymous'}</p>
              </div>
              {donation.donor_address && (
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1"><MapPin size={14}/> Address</p>
                  <p className="font-semibold text-slate-800">{donation.donor_address}</p>
                </div>
              )}
              {donation.donor?.phone_number && (
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1"><Phone size={14}/> Phone</p>
                  <p className="font-semibold text-slate-800">{donation.donor.phone_number}</p>
                </div>
              )}
            </div>
          </div>

          {/* Pickup Management */}
          <div className="bg-(--surface) p-8 rounded-3xl border border-(--border) shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-(--text) flex items-center gap-2">
                <Truck className="text-(--primary)" /> Pickup Management
              </h3>
              <div className="inline-flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
                <span className="text-sm font-bold text-slate-700">Status: {donation.pickup_status}</span>
              </div>
            </div>

            {donation.pickup_date && (
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl mb-6">
                <p className="text-sm font-bold text-blue-800 mb-1 flex items-center gap-2">
                  <Calendar size={16} /> Scheduled Date
                </p>
                <p className="font-semibold text-blue-900">
                  {new Date(donation.pickup_date).toLocaleString()}
                </p>
                {donation.pickup_instructions && (
                  <p className="text-sm text-blue-700 mt-2 border-t border-blue-200 pt-2">
                    <span className="font-bold">Instructions:</span> {donation.pickup_instructions}
                  </p>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-4 border-t border-(--border) pt-6">
              {(donation.pickup_status === 'NOT_REQUIRED' || donation.pickup_status === 'PENDING' || donation.pickup_status === 'CANCELLED') && (
                <button
                  onClick={() => setShowPickupModal(true)}
                  className="btn btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  <Calendar size={18} /> Schedule Pickup
                </button>
              )}
              {donation.pickup_status === 'SCHEDULED' && (
                <>
                  <button
                    onClick={() => setShowPickupModal(true)}
                    className="btn bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-200 flex-1 flex items-center justify-center gap-2 font-bold"
                  >
                    <RefreshCw size={18} /> Reschedule
                  </button>
                  <button
                    onClick={handleCompletePickup}
                    className="btn bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200 flex-1 flex items-center justify-center gap-2 font-bold"
                  >
                    <CheckSquare size={18} /> Mark Completed
                  </button>
                  <button
                    onClick={handleCancelPickup}
                    className="btn bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 flex-1 flex items-center justify-center gap-2 font-bold"
                  >
                    <XCircle size={18} /> Cancel Pickup
                  </button>
                </>
              )}
            </div>
          </div>
          
          {/* Communication */}
          <DonationChat donationId={donation.id} />

        </div>

        <div className="lg:w-1/3 space-y-6">
          {/* Timeline */}
          <div className="bg-(--surface) p-6 rounded-3xl border border-(--border) shadow-sm sticky top-24">
            <h3 className="text-lg font-bold text-(--text) mb-6 border-b border-(--border) pb-4">Activity Timeline</h3>
            <DonationTimeline logs={logs} />
          </div>
        </div>
      </div>

      <PickupScheduleModal 
        isOpen={showPickupModal}
        onClose={() => setShowPickupModal(false)}
        onSchedule={handleSchedulePickup}
        initialData={{
          pickup_date: donation.pickup_date ? new Date(donation.pickup_date).toISOString().slice(0,16) : '',
          pickup_instructions: donation.pickup_instructions || ''
        }}
      />
    </div>
  );
};

export default NGODonationDetails;
