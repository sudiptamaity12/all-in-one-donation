import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Helmet } from 'react-helmet-async';
import { Search, MapPin, CheckCircle, XCircle, CreditCard, Eye, Download, Image as ImageIcon, FileText, ArrowUpDown, Filter, ChevronLeft, ChevronRight, Layers } from 'lucide-react';

const AdminMoneyDonations = () => {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Filters & Pagination
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateRange, setDateRange] = useState(''); // e.g. 'today', 'week', 'month', 'all'
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [sortBy, setSortBy] = useState('-created_at');

  const [selectedDonation, setSelectedDonation] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [rejectionNotes, setRejectionNotes] = useState('');

  // Bulk Selection
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Statistics
  const [stats, setStats] = useState({
    totalAmount: 0,
    verifiedAmount: 0,
    pendingAmount: 0,
    todayAmount: 0,
    monthlyAmount: 0,
    totalCount: 0,
    verifiedCount: 0,
    pendingCount: 0,
    rejectedCount: 0
  });

  const fetchDonations = useCallback(async () => {
    try {
      setLoading(true);
      let url = `/admin/money-donations/?page=${page}`;
      if (searchTerm) url += `&search=${searchTerm}`;
      if (statusFilter) url += `&payment_status=${statusFilter}`;
      if (sortBy) url += `&ordering=${sortBy}`;
      // Custom query params if we supported them fully on backend, but we'll do client-side filtering if backend doesn't support it.
      // Assuming DRF supports standard filtering via django-filter or similar:
      
      const res = await api.get(url);
      
      let fetchedDonations = Array.isArray(res.data) ? res.data : res.data?.results || [];
      
      // Client-side advanced filtering if backend lacks complex filters (for robustness)
      if (minAmount) fetchedDonations = fetchedDonations.filter(d => parseFloat(d.amount) >= parseFloat(minAmount));
      if (maxAmount) fetchedDonations = fetchedDonations.filter(d => parseFloat(d.amount) <= parseFloat(maxAmount));
      
      if (dateRange === 'today') {
         const today = new Date().toDateString();
         fetchedDonations = fetchedDonations.filter(d => new Date(d.created_at).toDateString() === today);
      } else if (dateRange === 'month') {
         const month = new Date().getMonth();
         const year = new Date().getFullYear();
         fetchedDonations = fetchedDonations.filter(d => {
             const dt = new Date(d.created_at);
             return dt.getMonth() === month && dt.getFullYear() === year;
         });
      }

      setDonations(fetchedDonations);
      calculateStats(); // Ideally backend provides stats, but we'll calculate from available dataset
    } catch (error) {
      console.error(error);
      toast.error('Failed to load financial donations');
    } finally {
      setLoading(false);
    }
  }, [page, searchTerm, statusFilter, sortBy, minAmount, maxAmount, dateRange]);

  // Full fetch for accurate stats if pagination is active (Optional, simplified here)
  const calculateStats = async () => {
      try {
          const res = await api.get('/admin/money-donations/');
          const allData = Array.isArray(res.data) ? res.data : res.data?.results || [];
          
          const now = new Date();
          const today = now.toDateString();
          const currentMonth = now.getMonth();
          
          let st = { totalAmount: 0, verifiedAmount: 0, pendingAmount: 0, todayAmount: 0, monthlyAmount: 0, totalCount: allData.length, verifiedCount: 0, pendingCount: 0, rejectedCount: 0 };
          
          allData.forEach(d => {
              const amt = parseFloat(d.amount);
              const dt = new Date(d.created_at);
              
              st.totalAmount += amt;
              if (d.payment_status === 'VERIFIED') {
                  st.verifiedAmount += amt;
                  st.verifiedCount++;
              } else if (d.payment_status === 'PENDING') {
                  st.pendingAmount += amt;
                  st.pendingCount++;
              } else if (d.payment_status === 'REJECTED') {
                  st.rejectedCount++;
              }
              
              if (dt.toDateString() === today) st.todayAmount += amt;
              if (dt.getMonth() === currentMonth) st.monthlyAmount += amt;
          });
          setStats(st);
      } catch (error) {
          console.error(error);
          // Fallback to current list
      }
  };

  useEffect(() => {
    fetchDonations();
  }, [fetchDonations]);

  const handleVerify = async (id) => {
    if (!window.confirm('Are you sure you want to verify this payment?')) return;
    try {
      await api.patch(`/admin/money-donations/${id}/verify/`);
      toast.success('Donation verified successfully!');
      setIsModalOpen(false);
      fetchDonations();
    } catch (error) {
      console.error(error);
      toast.error('Failed to verify donation');
    }
  };

  const handleReject = async (id) => {
    if (!rejectionNotes.trim()) {
      toast.error('Please provide a reason for rejection.');
      return;
    }
    try {
      await api.patch(`/admin/money-donations/${id}/reject/`, { verification_notes: rejectionNotes });
      toast.success('Donation rejected successfully.');
      setIsModalOpen(false);
      fetchDonations();
    } catch (error) {
      console.error(error);
      toast.error('Failed to reject donation');
    }
  };

  const handleBulkAction = async (action) => {
      if (selectedIds.size === 0) return toast.error('No items selected');
      if (!window.confirm(`Are you sure you want to bulk ${action} ${selectedIds.size} donations?`)) return;
      
      const promises = Array.from(selectedIds).map(id => {
          if (action === 'verify') return api.patch(`/admin/money-donations/${id}/verify/`);
          if (action === 'reject') return api.patch(`/admin/money-donations/${id}/reject/`, { verification_notes: 'Bulk Rejected' });
          return null;
      });

      try {
          await Promise.all(promises);
          toast.success(`Bulk ${action} completed successfully`);
          setSelectedIds(new Set());
          fetchDonations();
      } catch (error) {
          console.error(error);
          toast.error(`Some bulk actions failed`);
          fetchDonations();
      }
  };

  const exportCSV = async () => {
    try {
        const res = await api.get('/admin/money-donations/');
        const allData = Array.isArray(res.data) ? res.data : res.data?.results || [];
        if (allData.length === 0) return toast.error('No data to export');
        
        const headers = ['Ref ID', 'TXN ID', 'Donor Name', 'Email', 'Phone', 'Amount', 'Payment Method', 'Status', 'Date', 'Admin Notes', 'Donor Note'];
        const rows = allData.map(d => [
            d.reference_id || 'N/A',
            d.transaction_id || 'N/A',
            d.donor_name, 
            d.email, 
            d.phone, 
            d.amount, 
            d.payment_method, 
            d.payment_status, 
            new Date(d.created_at).toLocaleString(),
            `"${d.verification_notes || ''}"`,
            `"${d.note || ''}"`
        ]);
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows.map(e => e.join(','))].join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `financial_donations_${new Date().getTime()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error(error);
        toast.error('Export failed');
    }
  };

  const toggleSelection = (id) => {
      const newSet = new Set(selectedIds);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      setSelectedIds(newSet);
  };

  const toggleAll = () => {
      if (selectedIds.size === donations.length) {
          setSelectedIds(new Set());
      } else {
          setSelectedIds(new Set(donations.map(d => d.id)));
      }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING': return <span className="px-2.5 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-md border border-amber-200">Pending</span>;
      case 'VERIFIED': return <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-md border border-emerald-200">Verified</span>;
      case 'REJECTED': return <span className="px-2.5 py-1 bg-red-50 text-red-700 text-xs font-bold rounded-md border border-red-200">Rejected</span>;
      default: return <span className="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-md border border-slate-200">{status}</span>;
    }
  };

  const openModal = (donation) => {
    setSelectedDonation(donation);
    setRejectionNotes('');
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6 pb-12">
      <Helmet><title>Financial Donations | GiveHope Admin</title></Helmet>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Financial Donations</h2>
          <p className="text-slate-500 mt-1">Manage and verify monetary contributions securely.</p>
        </div>
        <div className="flex gap-3">
          <button onClick={exportCSV} className="flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition-colors shadow-sm">
            <Download size={16} /> Export CSV / Excel
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500 font-semibold mb-1">Total Verified Amount</p>
              <p className="text-2xl font-extrabold text-teal-700">₹{stats.verifiedAmount.toFixed(2)}</p>
              <p className="text-xs text-slate-400 mt-2">{stats.verifiedCount} donations verified</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500 font-semibold mb-1">Pending Amount</p>
              <p className="text-2xl font-extrabold text-amber-600">₹{stats.pendingAmount.toFixed(2)}</p>
              <p className="text-xs text-slate-400 mt-2">{stats.pendingCount} donations pending</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500 font-semibold mb-1">This Month's Amount</p>
              <p className="text-2xl font-extrabold text-slate-800">₹{stats.monthlyAmount.toFixed(2)}</p>
              <p className="text-xs text-slate-400 mt-2">Today: ₹{stats.todayAmount.toFixed(2)}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center items-center text-center">
              <p className="text-sm text-slate-500 font-semibold mb-1">Total Contributions</p>
              <p className="text-3xl font-extrabold text-slate-800">{stats.totalCount}</p>
          </div>
      </div>

      {/* Advanced Filters */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-4 items-center w-full lg:w-auto">
            <div className="relative grow lg:grow-0">
                <input 
                type="text" 
                placeholder="Search name, ref, txn..." 
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
                className="w-full lg:w-64 pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-100 focus:border-teal-400 outline-none transition-all shadow-sm text-sm"
                />
                <Search size={18} className="absolute left-3 top-2.5 text-slate-400" />
            </div>
            
            <select 
                className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-100 outline-none text-sm font-medium"
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="VERIFIED">Verified</option>
                <option value="REJECTED">Rejected</option>
            </select>

            <select 
                className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-100 outline-none text-sm font-medium"
                value={dateRange}
                onChange={(e) => { setDateRange(e.target.value); setPage(1); }}
            >
                <option value="">All Time</option>
                <option value="today">Today</option>
                <option value="month">This Month</option>
            </select>

            <div className="flex items-center gap-2">
                <input type="number" placeholder="Min ₹" value={minAmount} onChange={e => {setMinAmount(e.target.value); setPage(1);}} className="w-24 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none" />
                <span className="text-slate-400">-</span>
                <input type="number" placeholder="Max ₹" value={maxAmount} onChange={e => {setMaxAmount(e.target.value); setPage(1);}} className="w-24 px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none" />
            </div>
          </div>
          
          <div className="flex items-center gap-2">
             {selectedIds.size > 0 && (
                <div className="flex items-center gap-2 mr-4 bg-teal-50 px-3 py-1.5 rounded-lg border border-teal-100">
                    <span className="text-xs font-bold text-teal-800">{selectedIds.size} Selected</span>
                    <button onClick={() => handleBulkAction('verify')} className="text-xs bg-emerald-600 text-white px-2 py-1 rounded hover:bg-emerald-700 font-semibold">Approve All</button>
                    <button onClick={() => handleBulkAction('reject')} className="text-xs bg-red-600 text-white px-2 py-1 rounded hover:bg-red-700 font-semibold">Reject All</button>
                </div>
             )}
          </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-200">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs uppercase tracking-wider">
                <th className="p-4 w-12 text-center">
                    <input type="checkbox" onChange={toggleAll} checked={donations.length > 0 && selectedIds.size === donations.length} className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"/>
                </th>
                <th className="p-4 font-semibold cursor-pointer hover:text-teal-600" onClick={() => setSortBy(sortBy === 'donor_name' ? '-donor_name' : 'donor_name')}>
                    Donor Info <ArrowUpDown size={12} className="inline ml-1"/>
                </th>
                <th className="p-4 font-semibold">Transaction Details</th>
                <th className="p-4 font-semibold cursor-pointer hover:text-teal-600" onClick={() => setSortBy(sortBy === 'amount' ? '-amount' : 'amount')}>
                    Amount <ArrowUpDown size={12} className="inline ml-1"/>
                </th>
                <th className="p-4 font-semibold">Status</th>
                <th className="p-4 font-semibold cursor-pointer hover:text-teal-600" onClick={() => setSortBy(sortBy === 'created_at' ? '-created_at' : 'created_at')}>
                    Date <ArrowUpDown size={12} className="inline ml-1"/>
                </th>
                <th className="p-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan="7" className="p-8 text-center text-slate-500">Loading financial donations...</td></tr>
              ) : donations.length === 0 ? (
                <tr><td colSpan="7" className="p-8 text-center text-slate-500">No donations found matching criteria.</td></tr>
              ) : (
                donations.map(don => (
                  <tr key={don.id} className={`hover:bg-slate-50 transition-colors ${selectedIds.has(don.id) ? 'bg-teal-50/50' : ''}`}>
                    <td className="p-4 text-center">
                        <input type="checkbox" onChange={() => toggleSelection(don.id)} checked={selectedIds.has(don.id)} className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"/>
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-slate-800 text-sm">{don.donor_name}</p>
                      <p className="text-xs text-slate-500">{don.email}</p>
                      <p className="text-xs text-slate-500">{don.phone}</p>
                    </td>
                    <td className="p-4">
                        <p className="text-xs font-semibold text-slate-600">Ref: {don.reference_id}</p>
                        {don.transaction_id && <p className="text-xs text-slate-500">TXN: {don.transaction_id}</p>}
                    </td>
                    <td className="p-4 font-extrabold text-teal-700">₹{parseFloat(don.amount).toFixed(2)}</td>
                    <td className="p-4">{getStatusBadge(don.payment_status)}</td>
                    <td className="p-4 text-sm text-slate-600">{new Date(don.created_at).toLocaleDateString()}</td>
                    <td className="p-4 text-right">
                      <button 
                        onClick={() => openModal(don)}
                        className="px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-700 rounded-lg transition-colors border border-slate-200 hover:border-teal-200 text-sm font-semibold flex items-center gap-2 ml-auto"
                      >
                        <Eye size={16} /> Review
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        
        {/* Pagination Controls */}
        <div className="p-4 border-t border-slate-200 flex justify-between items-center bg-slate-50">
            <span className="text-sm text-slate-500">Showing {donations.length} results</span>
            <div className="flex gap-2">
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="p-2 border border-slate-200 rounded-lg bg-white disabled:opacity-50 hover:bg-slate-100"><ChevronLeft size={16}/></button>
                <span className="px-4 py-2 text-sm font-bold text-slate-700">Page {page}</span>
                <button disabled={donations.length < 10} onClick={() => setPage(p => p + 1)} className="p-2 border border-slate-200 rounded-lg bg-white disabled:opacity-50 hover:bg-slate-100"><ChevronRight size={16}/></button>
            </div>
        </div>
      </div>

      {/* Detail & Verification Modal */}
      {isModalOpen && selectedDonation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <CreditCard className="text-teal-600" /> Donation Verification
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1 flex flex-col md:flex-row gap-8">
              {/* Left Column: Info */}
              <div className="flex-1 space-y-6">
                <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Donor Information</h4>
                  <p className="font-bold text-slate-800 text-lg mb-1">{selectedDonation.donor_name}</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                      <p className="text-slate-600"><span className="font-semibold">Email:</span> <br/>{selectedDonation.email}</p>
                      <p className="text-slate-600"><span className="font-semibold">Phone:</span> <br/>{selectedDonation.phone}</p>
                  </div>
                </div>
                
                <div className="bg-teal-50 p-5 rounded-2xl border border-teal-100">
                  <h4 className="text-xs font-bold text-teal-600 uppercase tracking-wider mb-3">Transaction Details</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-teal-800 font-semibold">Amount</p>
                      <p className="font-extrabold text-teal-700 text-2xl">₹{parseFloat(selectedDonation.amount).toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-teal-800 font-semibold">Status</p>
                      <div className="mt-1">{getStatusBadge(selectedDonation.payment_status)}</div>
                    </div>
                    <div>
                      <p className="text-xs text-teal-800 font-semibold">Reference ID</p>
                      <p className="font-mono text-slate-800 text-sm font-bold bg-white px-2 py-1 inline-block rounded border border-teal-200 mt-1">{selectedDonation.reference_id}</p>
                    </div>
                    <div>
                      <p className="text-xs text-teal-800 font-semibold">Transaction ID</p>
                      <p className="font-semibold text-slate-800">{selectedDonation.transaction_id || 'Not Provided'}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-xs text-teal-800 font-semibold">Date Submitted</p>
                      <p className="font-semibold text-slate-800">{new Date(selectedDonation.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {selectedDonation.note && (
                    <div className="bg-blue-50 p-4 rounded-xl border border-blue-200 text-blue-800">
                        <p className="text-xs font-bold uppercase tracking-wider mb-1 text-blue-600">Donor Note</p>
                        <p className="text-sm font-medium italic">"{selectedDonation.note}"</p>
                    </div>
                )}

                {selectedDonation.payment_status === 'REJECTED' && selectedDonation.verification_notes && (
                  <div className="bg-red-50 p-4 rounded-xl border border-red-200 text-red-800">
                    <p className="text-xs font-bold uppercase tracking-wider mb-1 text-red-600">Rejection Reason</p>
                    <p className="text-sm font-medium">{selectedDonation.verification_notes}</p>
                  </div>
                )}
                
                {selectedDonation.payment_status === 'PENDING' && (
                  <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <h4 className="text-sm font-bold text-slate-700">Verification Actions</h4>
                    <textarea 
                      placeholder="Add remarks (required for rejection, optional for approval)..."
                      className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-200 outline-none text-sm resize-none bg-slate-50"
                      rows="3"
                      value={rejectionNotes}
                      onChange={e => setRejectionNotes(e.target.value)}
                    ></textarea>
                    <div className="flex gap-3 pt-2">
                      <button 
                        onClick={() => handleVerify(selectedDonation.id)}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-md hover:shadow-lg"
                      >
                        <CheckCircle size={18} /> Verify & Approve
                      </button>
                      <button 
                        onClick={() => handleReject(selectedDonation.id)}
                        className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors shadow-sm hover:border-red-300"
                      >
                        <XCircle size={18} /> Reject
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: Screenshot */}
              <div className="flex-1 flex flex-col">
                <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <ImageIcon size={16} /> Payment Proof Screenshot
                </h4>
                {selectedDonation.payment_screenshot ? (
                  <div className="bg-slate-100 rounded-2xl p-4 border border-slate-200 flex-1 flex flex-col items-center justify-center overflow-hidden min-h-100 relative group">
                    {selectedDonation.payment_screenshot.toLowerCase().endsWith('.pdf') ? (
                      <a href={selectedDonation.payment_screenshot} target="_blank" rel="noreferrer" className="flex flex-col items-center justify-center text-teal-600 hover:text-teal-700 hover:underline">
                        <FileText size={64} className="mb-4" />
                        <span className="font-bold text-lg">Open PDF Document</span>
                      </a>
                    ) : (
                      <>
                        <img 
                            src={selectedDonation.payment_screenshot} 
                            alt="Payment Screenshot" 
                            className="w-full h-full object-contain rounded-xl shadow-sm transition-transform duration-500 group-hover:scale-150 origin-center cursor-zoom-in"
                        />
                        <div className="absolute bottom-4 right-4 bg-black/50 text-white px-3 py-1.5 rounded-lg text-xs font-bold backdrop-blur-md pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                            Hover to Zoom
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="bg-slate-50 rounded-2xl flex-1 min-h-100 border border-slate-200 border-dashed flex items-center justify-center text-slate-400 flex-col">
                    <ImageIcon size={48} className="mb-3 opacity-30" />
                    <p className="font-medium text-sm">No screenshot uploaded</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminMoneyDonations;
