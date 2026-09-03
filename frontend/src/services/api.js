import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
import { useAuthStore } from '../store/authStore';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 20000,
});

const isFormData = (value) => {
  return (
    value instanceof FormData ||
    (value && typeof value === 'object' && typeof value.append === 'function' && typeof value.get === 'function')
  );
};

const getPersistedToken = () => {
  try {
    const persisted = localStorage.getItem('cmrpi-auth-storage');
    if (!persisted) return null;
    const parsed = JSON.parse(persisted);
    return parsed?.token || null;
  } catch {
    return null;
  }
};

const isTokenExpired = (token) => {
  if (!token) return false;
  try {
    const decoded = jwtDecode(token);
    return decoded?.exp ? decoded.exp * 1000 <= Date.now() : false;
  } catch {
    return true;
  }
};

const clearAuthState = () => {
  try {
    localStorage.removeItem('cmrpi-auth-storage');
  } catch {
    // ignore localStorage errors
  }

  const authState = useAuthStore.getState();
  if (typeof authState.logout === 'function') {
    authState.logout().catch(() => {});
  } else {
    useAuthStore.setState({ token: null, user: null, isAuthenticated: false, loading: false });
  }
};

api.interceptors.request.use((config) => {
  let token = useAuthStore.getState().token;
  if (!token) {
    token = getPersistedToken();
  }

  config.headers = config.headers || {};

  if (token) {
    if (isTokenExpired(token)) {
      clearAuthState();
      return Promise.reject(new Error('Session expirée. Veuillez vous reconnecter.'));
    }

    config.headers.Authorization = `Bearer ${token}`;
    // mask token in logs for security
    try {
      const raw = config.headers.Authorization || '';
      const masked = raw ? `${raw.slice(0, 10)}...${raw.slice(-6)}` : raw;
      console.log('[api] Authorization header:', masked);
    } catch (e) {
      // ignore
    }
  }

  const removeContentType = (headers) => {
    if (!headers) return;
    Object.keys(headers).forEach((key) => {
      if (key.toLowerCase() === 'content-type') {
        delete headers[key];
      }
    });
  };

  if (isFormData(config.data)) {
    removeContentType(config.headers);
    removeContentType(config.headers?.common);
    removeContentType(config.headers?.put);
    removeContentType(config.headers?.post);
  } else {
    if (!config.headers['Content-Type'] && !config.headers['content-type']) {
      config.headers['Content-Type'] = 'application/json';
    }
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      clearAuthState();
    }

    const backendMessage =
      error.response?.data?.message ||
      error.response?.data?.error ||
      error.response?.data?.errors?.[0]?.msg ||
      error.message ||
      'Une erreur est survenue.';

    const enhancedError = new Error(backendMessage);
    enhancedError.status = error.response?.status;
    enhancedError.response = error.response;
    enhancedError.data = error.response?.data;

    return Promise.reject(enhancedError);
  }
);

// --- simple response caching for heavy resources loaded elsewhere ---
api._cacheUsers = null;
api.getCachedUsers = () => api._cacheUsers;

// intercept successful responses to populate cache when /users is fetched
api.interceptors.response.use((response) => {
  try {
    const url = response.config?.url || '';
    const method = (response.config?.method || '').toLowerCase();
    if (method === 'get' && url && url.includes('/users')) {
      const data = response.data?.data || response.data || [];
      api._cacheUsers = Array.isArray(data) ? data : [];
    }
  } catch (err) {
    // ignore caching errors
  }
  return response;
}, (error) => Promise.reject(error));

export default api;