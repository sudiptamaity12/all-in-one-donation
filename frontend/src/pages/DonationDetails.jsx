import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Package, MapPin, Clock, Calendar, ArrowLeft, Truck } from 'lucide-react';
import api from '../services/api';
import { SkeletonList } from '../components/Skeleton';
import DonationTimeline from '../components/DonationTimeline';
import DonationChat from '../components/DonationChat';

const DonationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [donation, setDonation] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetails = async () => {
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
    };

    fetchDetails();
  }, [id]);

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
            onClick={() => navigate('/dashboard')}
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
        <title>Donation Details | GiveHope</title>
      </Helmet>
      
      <button 
        onClick={() => navigate('/dashboard')}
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
                <div className="text-sm font-bold bg-slate-100 px-4 py-2 rounded-xl text-slate-700">
                  Status: <span className="text-(--primary)">{donation.status}</span>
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
              <div className="flex items-start gap-3">
                <Clock className="text-slate-400 mt-0.5" size={20} />
                <div>
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Created</p>
                  <p className="font-semibold text-(--text)">
                    {new Date(donation.created_at).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* NGO & Pickup Info */}
          <div className="bg-(--surface) p-8 rounded-3xl border border-(--border) shadow-sm">
            <h3 className="text-xl font-bold text-(--text) mb-6 flex items-center gap-2">
              <Truck className="text-(--primary)" /> Pickup & NGO Details
            </h3>
            
            <div className="space-y-6">
              <div>
                <p className="text-sm font-bold text-slate-500 mb-1">Pickup Status</p>
                <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-lg">
                  <span className="font-semibold text-slate-700">{donation.pickup_status}</span>
                </div>
              </div>

              {donation.pickup_date && (
                <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl">
                  <p className="text-sm font-bold text-blue-800 mb-1 flex items-center gap-2">
                    <Calendar size={16} /> Scheduled Pickup Date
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

              {/* Only show NGO info if authorized (backend includes it) */}
              {donation.ngo && (
                <div className="border border-(--border) rounded-xl p-5 bg-slate-50">
                  <h4 className="font-bold text-(--text) mb-3">Assigned NGO</h4>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center font-bold text-xl border border-teal-200">
                      {donation.ngo.ngo_name ? donation.ngo.ngo_name.charAt(0) : 'N'}
                    </div>
                    <div>
                      <p className="font-bold text-lg text-slate-800">{donation.ngo.ngo_name}</p>
                      <p className="text-sm text-slate-500">{donation.ngo.email}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Communication */}
          {(donation.status === 'CLAIMED' || donation.status === 'COMPLETED') && (
            <DonationChat donationId={donation.id} />
          )}

        </div>

        <div className="lg:w-1/3 space-y-6">
          {/* Timeline */}
          <div className="bg-(--surface) p-6 rounded-3xl border border-(--border) shadow-sm sticky top-24">
            <h3 className="text-lg font-bold text-(--text) mb-6 border-b border-(--border) pb-4">Activity Timeline</h3>
            <DonationTimeline logs={logs} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonationDetails;
