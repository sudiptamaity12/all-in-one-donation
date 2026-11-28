import axios from 'axios';
import { API_BASE_URL } from '../config';
import toast from 'react-hot-toast';

const isAuthRoute = (url) => {
  if (!url) return false;
  return ['/users/login', '/users/register', '/users/token/refresh'].some((segment) => url.includes(segment));
};

const getErrorMessage = (error) => {
  const data = error?.response?.data;
  if (typeof data === 'string') {
    // If Django returned HTML (e.g. 403 CSRF failure or 500 debug error)
    if (data.includes('<html') || data.includes('<!DOCTYPE') || data.includes('<title>')) {
      if (data.includes('CSRF verification failed')) {
        return 'CSRF verification failed. Please check backend CORS and CSRF trusted origins.';
      }
      return 'Request failed. Please try again or check server logs.';
    }
    return data;
  }
  if (data?.detail) return data.detail;
  if (data?.message) return data.message;
  return 'Something went wrong. Please try again.';
};

// Observer system callbacks for React state synchronization
let authCallbacks = {
  onSessionExpired: null,
  onTokenRefreshed: null,
  onBackendDown: null,
};

export const registerAuthCallbacks = (callbacks) => {
  authCallbacks = { ...authCallbacks, ...callbacks };
};

// Simple 3-second throttle for toast alerts to prevent toast spamming
let lastToastTime = 0;
const showThrottledToast = (message, type = 'error') => {
  const now = Date.now();
  if (now - lastToastTime > 3000) {
    if (type === 'error') {
      toast.error(message);
    } else if (type === 'success') {
      toast.success(message);
    } else {
      toast(message);
    }
    lastToastTime = now;
  }
};

const handleBackendStatus = (isDown) => {
  if (authCallbacks.onBackendDown) {
    authCallbacks.onBackendDown(isDown);
  }
};

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor: Attach JWT token automatically
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (!config.headers['Content-Type'] && config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Centralized Token Refresh, Error Mapping & Retries
api.interceptors.response.use(
  (response) => {
    // If request succeeds, backend is online
    handleBackendStatus(false);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle offline and timeout issues
    if (!error.response) {
      handleBackendStatus(true);
      if (error.code === 'ECONNABORTED') {
        showThrottledToast('Request timed out. Please check your internet connection.');
      } else {
        showThrottledToast('Server is unreachable. Please ensure the backend is running at http://127.0.0.1:8000.');
      }
      return Promise.reject(error);
    }

    // Backend is reachable, update state
    handleBackendStatus(false);

    // Handle 5xx Server Errors
    if (error.response.status >= 500) {
      showThrottledToast('Server is currently unavailable. Please try again later.');
      return Promise.reject(error);
    }

    // Handle 403 Forbidden
    if (error.response.status === 403) {
      showThrottledToast(getErrorMessage(error));
      return Promise.reject(error);
    }

    // Centralized 401 Handling & Token Refresh Flow
    if (
      error.response.status === 401 &&
      !originalRequest._retry &&
      originalRequest.url &&
      !isAuthRoute(originalRequest.url)
    ) {
      if (isRefreshing) {
        // Queue this request and wait for the token refresh to finish
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refresh');
      if (!refreshToken) {
        isRefreshing = false;
        handleSessionExpired();
        return Promise.reject(error);
      }

      try {
        // Attempt token refresh via background request (using trailing slash)
        const res = await axios.post(`${API_BASE_URL}/users/token/refresh/`, {
          refresh: refreshToken,
        });

        const newAccessToken = res.data.access;
        localStorage.setItem('token', newAccessToken);
        
        // Notify subscriber callback for context update
        if (authCallbacks.onTokenRefreshed) {
          authCallbacks.onTokenRefreshed(newAccessToken);
        }
        
        // Dispatch fallback event for any legacy window listeners
        window.dispatchEvent(new CustomEvent('auth-refreshed', { detail: newAccessToken }));
        
        processQueue(null, newAccessToken);
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        handleSessionExpired();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    showThrottledToast(getErrorMessage(error));
    return Promise.reject(error);
  }
);

const handleSessionExpired = () => {
  console.warn('Authentication token expired/invalid - clearing auth state.');
  localStorage.removeItem('token');
  localStorage.removeItem('refresh');
  localStorage.removeItem('user_role');
  localStorage.removeItem('username');
  
  showThrottledToast('Your session has expired. Please log in again.');
  
  if (authCallbacks.onSessionExpired) {
    authCallbacks.onSessionExpired();
  }
  
  // Dispatch fallback event for legacy window listeners
  window.dispatchEvent(new Event('auth-expired'));
};

export default api;
