import axios from 'axios';

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 12000 });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('smartbike_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(response => response, error => {
  if (error.response?.status === 401) {
    localStorage.removeItem('smartbike_token');
    localStorage.removeItem('smartbike_user');
    window.dispatchEvent(new Event('smartbike:auth-expired'));
  }
  return Promise.reject(error);
});

export function messageFor(error) {
  if (!navigator.onLine || error.code === 'ERR_NETWORK') return 'You are offline. Reconnect to complete this action.';
  return error.response?.data?.error || error.response?.data?.message || error.message || 'Something went wrong.';
}

export default api;
