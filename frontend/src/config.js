const envBaseUrl = import.meta.env.VITE_API_BASE_URL || '';

export const API_BASE_URL = envBaseUrl.replace(/\/$/, '') || 'http://127.0.0.1:8000/api';
export const APP_NAME = 'GiveHope';