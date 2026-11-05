import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { KeyRound, ArrowRight, RefreshCw } from 'lucide-react';
import api from '../services/api';

const VerifyOTP = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
  const [lockedUntil, setLockedUntil] = useState(null);
  
  const inputRefs = useRef([]);
  const location = useLocation();
  const navigate = useNavigate();
  
  const email = location.state?.email;

  useEffect(() => {
    if (!email) {
      navigate('/forgot-password');
      return;
    }
    
    // Focus first input
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, [email, navigate]);

  // Timer logic
  useEffect(() => {
    if (timeLeft <= 0) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    
    return () => clearInterval(timer);
  }, [timeLeft]);

  // Locked timer logic
  useEffect(() => {
    if (!lockedUntil) return;
    
    const timer = setInterval(() => {
      if (new Date() >= lockedUntil) {
        setLockedUntil(null);
      }
    }, 1000);
    
    return () => clearInterval(timer);
  }, [lockedUntil]);

  const handleChange = (index, value) => {
    if (isNaN(value)) return;
    
    const newOtp = [...otp];
    // Take only the last character if multiple are entered
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    // Auto-advance
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text/plain').replace(/\D/g, '').substring(0, 6);
    
    if (pastedData) {
      const newOtp = [...otp];
      for (let i = 0; i < pastedData.length; i++) {
        newOtp[i] = pastedData[i];
      }
      setOtp(newOtp);
      
      // Focus the next empty input, or the last one
      const nextIndex = pastedData.length < 6 ? pastedData.length : 5;
      inputRefs.current[nextIndex].focus();
    }
  };

  const handleResend = async () => {
    if (lockedUntil) {
      toast.error('Account is temporarily locked. Please wait.');
      return;
    }

    try {
      setResending(true);
      await api.post('/users/resend-otp/', { email });
      toast.success('A new OTP has been sent to your email.');
      setTimeLeft(600); // Reset timer to 10 mins
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0].focus();
    } catch (err) {
      if (err.response?.data?.detail) {
        toast.error(err.response.data.detail);
      } else {
        toast.error('Failed to resend OTP.');
      }
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const otpValue = otp.join('');
    
    if (otpValue.length !== 6) {
      toast.error('Please enter the complete 6-digit OTP');
      return;
    }
    
    if (lockedUntil) {
      toast.error('Account is temporarily locked. Please wait.');
      return;
    }
    
    try {
      setLoading(true);
      const res = await api.post('/users/verify-reset-otp/', { email, otp: otpValue });
      const { verification_token } = res.data;
      
      toast.success('OTP verified successfully!');
      navigate('/reset-password', { state: { verification_token, email } });
    } catch (err) {
      const detail = err.response?.data?.detail;
      if (detail) {
        toast.error(detail);
        
        // Check if locked
        if (detail.includes('locked')) {
          // Parse time if possible, or just set 30 mins
          // Backend returns: "OTP verification locked. Try again after HH:MM:SS UTC"
          const lockTime = new Date();
          lockTime.setMinutes(lockTime.getMinutes() + 30);
          setLockedUntil(lockTime);
        }
      } else {
        toast.error('Invalid OTP. Please try again.');
      }
      setOtp(['', '', '', '', '', '']);
      inputRefs.current[0].focus();
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const formatLockedTime = () => {
    if (!lockedUntil) return '';
    const diff = Math.ceil((lockedUntil - new Date()) / 1000);
    if (diff <= 0) return '';
    return formatTime(diff);
  };

  if (!email) return null; // Prevents render flash before redirect

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      <Helmet>
        <title>Verify OTP | GiveHope</title>
      </Helmet>
      
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[10%] right-[-5%] w-[30%] h-[30%] rounded-full bg-teal-100/50 blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-100/50 blur-3xl"></div>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center border-4 border-white shadow-sm">
            <KeyRound className="h-8 w-8 text-teal-600" />
          </div>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900 tracking-tight">
          Verify OTP
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600 px-4">
          We've sent a 6-digit one-time password to <br/><span className="font-bold text-slate-800">{email}</span>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white/80 backdrop-blur-xl py-8 px-4 shadow-xl border border-white rounded-3xl sm:px-10 relative overflow-hidden">
          
          {lockedUntil ? (
            <div className="text-center p-6 bg-red-50 border border-red-100 rounded-2xl mb-6">
              <h3 className="text-red-800 font-bold mb-2">Verification Locked</h3>
              <p className="text-red-600 text-sm mb-4">Too many failed attempts.</p>
              <div className="text-3xl font-mono font-bold text-red-500">{formatLockedTime()}</div>
              <p className="text-red-600 text-xs mt-2">until unlock</p>
            </div>
          ) : (
            <form className="space-y-8" onSubmit={handleSubmit}>
              <div className="flex justify-between items-center gap-2">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    ref={el => inputRefs.current[index] = el}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    onPaste={handlePaste}
                    className="w-12 h-14 text-center text-2xl font-bold border-2 border-slate-200 rounded-xl focus:border-teal-500 focus:ring-4 focus:ring-teal-500/20 outline-none bg-white/50 backdrop-blur-sm transition-all text-slate-800"
                  />
                ))}
              </div>

              <div className="flex items-center justify-between text-sm">
                <span className={`font-mono font-bold ${timeLeft < 60 ? 'text-red-500' : 'text-slate-500'}`}>
                  {formatTime(timeLeft)}
                </span>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={timeLeft > 0 || resending}
                  className="flex items-center gap-1 font-bold text-teal-600 hover:text-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <RefreshCw className={`h-4 w-4 ${resending ? 'animate-spin' : ''}`} />
                  Resend OTP
                </button>
              </div>

              <button
                type="submit"
                disabled={loading || otp.join('').length !== 6}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 transition-colors disabled:opacity-70 disabled:cursor-not-allowed group"
              >
                {loading ? (
                  <span className="flex items-center">
                    <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Verifying...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Verify & Continue <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default VerifyOTP;
