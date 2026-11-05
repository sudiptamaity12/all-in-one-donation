import React, { useState, useEffect } from 'react';
import { BarChart3, Users, Award, TrendingUp, Package } from 'lucide-react';
import api from '../services/api';

const CorporateDashboard = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch corporate's donations to calculate CSR metrics
    const fetchImpactData = async () => {
      try {
        const res = await api.get('/donations/');
        const donationData = Array.isArray(res.data) ? res.data : res.data?.results || [];
        setDonations(donationData);
      } catch (err) {
        console.error("Failed to load CSR data", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchImpactData();
  }, []);

  // Calculate Metrics
  const totalDonations = (donations || []).length;
  const completedDonations = (donations || []).filter(d => d?.status === 'COMPLETED').length;
  
  // Fake estimation for demo: 1 Food Donation = ~50 Meals, 1 Goods = ~20 Items, etc.
  const estimatedImpact = (donations || []).reduce((acc, curr) => {
    if (curr?.category === 'FOOD') return acc + 50;
    if (curr?.category === 'CLOTHES') return acc + 20;
    if (curr?.category === 'EDUCATION') return acc + 30;
    if (curr?.category === 'MEDICINE') return acc + 10;
    if (curr?.category === 'MONEY') return acc + 100; // Estimated lives based on monetary impact
    return acc;
  }, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">CSR Impact Report</h1>
          <p className="text-gray-500 mt-1">Corporate Social Responsibility Analytics & Metrics</p>
        </div>
        <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg font-medium shadow-sm transition-colors">
          Download PDF Report
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500">Aggregating corporate impact data...</div>
      ) : (
        <>
          {/* Top Level Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-indigo-600 p-6 rounded-2xl shadow-lg shadow-indigo-200 text-white relative overflow-hidden">
              <div className="absolute right-0 top-0 opacity-10 -mr-4 mt-2">
                <Package size={100} />
              </div>
              <p className="text-indigo-100 font-medium mb-1 relative z-10">Total Campaigns</p>
              <h3 className="text-4xl font-bold relative z-10">{totalDonations}</h3>
            </div>
            
            <div className="bg-emerald-600 p-6 rounded-2xl shadow-lg shadow-emerald-200 text-white relative overflow-hidden">
              <div className="absolute right-0 top-0 opacity-10 -mr-4 mt-2">
                <Users size={100} />
              </div>
              <p className="text-emerald-100 font-medium mb-1 relative z-10">Lives Impacted (est.)</p>
              <h3 className="text-4xl font-bold relative z-10">~{estimatedImpact}</h3>
            </div>
            
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-500 font-medium mb-1">Fulfillment Rate</p>
                  <h3 className="text-3xl font-bold text-gray-900">
                    {totalDonations ? Math.round((completedDonations / totalDonations) * 100) : 0}%
                  </h3>
                </div>
                <div className="bg-blue-50 text-blue-600 p-3 rounded-xl">
                  <TrendingUp size={24} />
                </div>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-gray-500 font-medium mb-1">CSR Points</p>
                  <h3 className="text-3xl font-bold text-gray-900">{totalDonations * 15}</h3>
                </div>
                <div className="bg-amber-50 text-amber-500 p-3 rounded-xl">
                  <Award size={24} />
                </div>
              </div>
            </div>
          </div>

          {/* Charts Area / Impact Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-gray-900 text-lg">Contribution by Category</h3>
                <BarChart3 className="text-gray-400" />
              </div>
              <div className="space-y-4">
                {/* Custom CSS Progress Bars */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">Food Distribution</span>
                    <span className="text-gray-500">{(donations || []).filter(d => d?.category === 'FOOD').length} Drives</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: totalDonations ? `${((donations || []).filter(d => d?.category === 'FOOD').length / totalDonations) * 100}%` : '0%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">Medicine & Health</span>
                    <span className="text-gray-500">{(donations || []).filter(d => d?.category === 'MEDICINE').length} Drives</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className="bg-emerald-500 h-2.5 rounded-full" style={{ width: totalDonations ? `${((donations || []).filter(d => d?.category === 'MEDICINE').length / totalDonations) * 100}%` : '0%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">Clothing & Education</span>
                    <span className="text-gray-500">{(donations || []).filter(d => ['CLOTHES', 'EDUCATION'].includes(d?.category)).length} Drives</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className="bg-amber-500 h-2.5 rounded-full" style={{ width: totalDonations ? `${((donations || []).filter(d => ['CLOTHES', 'EDUCATION'].includes(d?.category)).length / totalDonations) * 100}%` : '0%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium text-gray-700">Financial Aid</span>
                    <span className="text-gray-500">{(donations || []).filter(d => d?.category === 'MONEY').length} Donations</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div className="bg-emerald-600 h-2.5 rounded-full" style={{ width: totalDonations ? `${((donations || []).filter(d => d?.category === 'MONEY').length / totalDonations) * 100}%` : '0%' }}></div>
                  </div>
                </div>
              </div>
            </div>
 
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="font-bold text-gray-900 text-lg mb-6">Recent Initiatives</h3>
              <div className="space-y-5">
                {(donations || []).slice(0, 4).map((don, idx) => (
                  <div key={don?.id || idx} className="flex gap-4 items-start">
                    <div className="shrink-0 w-2 h-2 mt-2 rounded-full bg-indigo-500"></div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{don?.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{don?.created_at ? new Date(don.created_at).toLocaleDateString() : ''} • {don?.quantity}</p>
                    </div>
                  </div>
                ))}
                {(donations || []).length === 0 && <p className="text-gray-500 text-sm">No initiatives logged yet.</p>}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CorporateDashboard;
