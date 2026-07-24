import axios from 'axios';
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

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;

  config.headers = config.headers || {};

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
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
    const message =
      error.response?.data?.message || 'Une erreur est survenue.';
    return Promise.reject(new Error(message));
  }
);

export default api;