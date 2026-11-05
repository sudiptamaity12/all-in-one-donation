import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Save, Settings, Info, CreditCard, Image as ImageIcon, CheckCircle, Upload } from 'lucide-react';
import api from '../../services/api';

const AdminPaymentConfig = () => {
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [qrCodeFile, setQrCodeFile] = useState(null);
  const [qrCodePreview, setQrCodePreview] = useState(null);

  const { register, handleSubmit, watch, reset } = useForm({
    defaultValues: {
      account_holder_name: '',
      upi_id: '',
      bank_name: '',
      payment_instructions: '',
      enable_donations: true
    }
  });

  const fetchConfig = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/payment-config/');
      if (res.data && res.data.length > 0) {
        const data = res.data[0];
        setConfig(data);
        reset({
          account_holder_name: data.account_holder_name,
          upi_id: data.upi_id,
          bank_name: data.bank_name || '',
          payment_instructions: data.payment_instructions || '',
          enable_donations: data.enable_donations
        });
        if (data.qr_code_image) setQrCodePreview(data.qr_code_image);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load payment configuration');
    } finally {
      setLoading(false);
    }
  }, [reset]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('QR Code image must be less than 2MB');
        return;
      }
      setQrCodeFile(file);
      setQrCodePreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    const formData = new FormData();
    Object.keys(data).forEach(key => {
        formData.append(key, data[key]);
    });
    
    if (qrCodeFile) {
        formData.append('qr_code_image', qrCodeFile);
    }

    try {
        if (config && config.id) {
            await api.patch(`/admin/payment-config/${config.id}/`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            toast.success('Payment configuration updated successfully');
        } else {
            const res = await api.post('/admin/payment-config/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setConfig(res.data);
            toast.success('Payment configuration created successfully');
        }
        fetchConfig(); // refresh to get latest state
    } catch (err) {
        console.error(err);
        toast.error('Failed to save configuration');
    } finally {
        setIsSubmitting(false);
    }
  };

  if (loading) {
      return <div className="p-12 text-center text-slate-500 font-semibold">Loading Configuration...</div>;
  }

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      <Helmet><title>Payment Settings | GiveHope Admin</title></Helmet>
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-200 pb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight flex items-center gap-3">
              <Settings className="text-teal-600" /> Payment Settings
          </h2>
          <p className="text-slate-500 mt-2">Manage UPI details, QR codes, and donation status for the frontend app.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        
        <div className="p-6 md:p-8 space-y-8">
            {/* Status Section */}
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 flex items-start gap-4">
                <div className="p-3 bg-white rounded-full shadow-sm">
                    <Info className="text-teal-600" />
                </div>
                <div className="flex-1">
                    <h3 className="font-bold text-slate-800 mb-1">Financial Donations Status</h3>
                    <p className="text-sm text-slate-600 mb-4">Toggle whether the public can currently submit financial donations.</p>
                    <label className="flex items-center gap-3 cursor-pointer">
                        <div className="relative">
                            <input type="checkbox" className="sr-only peer" {...register('enable_donations')} />
                            <div className="w-14 h-7 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-1 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-teal-600"></div>
                        </div>
                        <span className="font-bold text-slate-800">{watch('enable_donations') ? 'Enabled (Accepting Donations)' : 'Disabled (Paused)'}</span>
                    </label>
                </div>
            </div>

            {/* Account Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
                        <CreditCard size={20} className="text-teal-600"/> Bank & UPI Details
                    </h3>
                    
                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Account Holder Name *</label>
                        <input 
                            type="text" 
                            {...register('account_holder_name', { required: true })}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-200 outline-none"
                            placeholder="e.g. GiveHope Foundation"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">UPI ID *</label>
                        <input 
                            type="text" 
                            {...register('upi_id', { required: true })}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-200 outline-none font-mono"
                            placeholder="e.g. name@bank"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Bank Name (Optional)</label>
                        <input 
                            type="text" 
                            {...register('bank_name')}
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-200 outline-none"
                            placeholder="e.g. State Bank of India"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-700 mb-2">Payment Instructions (Optional)</label>
                        <textarea 
                            {...register('payment_instructions')}
                            rows="4"
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-teal-200 outline-none resize-none"
                            placeholder="Add specific instructions for the donor..."
                        ></textarea>
                    </div>
                </div>

                {/* QR Code Section */}
                <div className="space-y-6">
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2 border-b border-slate-100 pb-2">
                        <ImageIcon size={20} className="text-teal-600"/> QR Code Image
                    </h3>

                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 flex flex-col items-center justify-center">
                        {qrCodePreview ? (
                            <div className="relative w-full flex flex-col items-center">
                                <img src={qrCodePreview} alt="QR Code Preview" className="w-48 h-48 object-contain mb-4 bg-white p-2 rounded-xl shadow-sm border border-slate-200" />
                                <label className="cursor-pointer bg-white text-slate-700 border border-slate-300 font-semibold py-2 px-4 rounded-xl hover:bg-slate-100 transition-colors shadow-sm text-sm">
                                    Change QR Image
                                    <input type="file" className="hidden" accept="image/jpeg,image/png" onChange={handleFileChange} />
                                </label>
                            </div>
                        ) : (
                            <label className="w-full h-48 border-2 border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-teal-400 hover:bg-teal-50/50 transition-colors group">
                                <input type="file" className="hidden" accept="image/jpeg,image/png" onChange={handleFileChange} />
                                <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center mb-3 group-hover:bg-teal-100 group-hover:text-teal-600 transition-colors">
                                    <Upload size={24} className="text-slate-500 group-hover:text-teal-600"/>
                                </div>
                                <span className="font-bold text-slate-600 text-sm">Upload QR Code</span>
                                <span className="text-xs text-slate-400 mt-1">JPG or PNG (Max 2MB)</span>
                            </label>
                        )}
                        {!qrCodePreview && !qrCodeFile && (
                            <p className="text-xs text-amber-600 font-semibold mt-4 text-center">
                                No QR code currently set. Donors will see a fallback placeholder.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-200 flex justify-end gap-4">
            <button 
                type="button" 
                onClick={() => { fetchConfig(); setQrCodeFile(null); }}
                className="px-6 py-3 bg-white border border-slate-300 rounded-xl text-slate-700 font-bold hover:bg-slate-100 transition-colors shadow-sm"
            >
                Cancel Changes
            </button>
            <button 
                type="submit" 
                disabled={isSubmitting}
                className="px-8 py-3 bg-teal-600 text-white rounded-xl font-bold hover:bg-teal-700 transition-colors shadow-sm flex items-center gap-2 disabled:opacity-70"
            >
                {isSubmitting ? (
                    <span className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2"></span>
                ) : (
                    <Save size={20} />
                )}
                Save Configuration
            </button>
        </div>
      </form>
    </div>
  );
};

export default AdminPaymentConfig;
