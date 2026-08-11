import api from './api';

const BACKEND_API_URL = import.meta.env.VITE_API_URL || '/api';
const BACKEND_ORIGIN = BACKEND_API_URL.replace(/\/api\/?$/, '') || window.location.origin;

export const getCertificatePdfUrl = (pdfUrl) => {
  if (!pdfUrl) return '';
  try {
    const absoluteUrl = new URL(pdfUrl);
    return absoluteUrl.href;
  } catch {
    if (pdfUrl.startsWith('/')) {
      return `${BACKEND_ORIGIN}${pdfUrl}`;
    }
    return `${BACKEND_ORIGIN}/${pdfUrl}`.replace(/([^:]\/)\//g, '$1');
  }
};

export async function getCertificates() {
  const response = await api.get('/certificates');
  return response.data?.data ?? response.data ?? [];
}

export async function getCertificate(id) {
  const response = await api.get(`/certificates/${id}`);
  return response.data?.data ?? response.data ?? {};
}

export async function createCertificate(payload) {
  const response = await api.post('/certificates', payload);
  return response.data?.data ?? response.data ?? {};
}

export async function updateCertificate(id, payload) {
  const response = await api.put(`/certificates/${id}`, payload);
  return response.data?.data ?? response.data ?? {};
}

export async function deleteCertificate(id) {
  return api.delete(`/certificates/${id}`);
}

export default {
  getCertificates,
  getCertificate,
  createCertificate,
  updateCertificate,
  deleteCertificate,
  getCertificatePdfUrl,
};
