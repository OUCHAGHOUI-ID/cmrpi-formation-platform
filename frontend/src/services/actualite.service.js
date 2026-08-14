import api from './api';

export const normalizeActualite = (item = {}) => {
  const API_URL = import.meta.env.VITE_API_URL || '/api';
  let BACKEND_BASE = API_URL.replace(/\/api\/?$/, '');
  if (!BACKEND_BASE) {
    BACKEND_BASE = (typeof window !== 'undefined' && window.location && window.location.origin) ? window.location.origin : '';
  }

  let image = item.image || '';
  if (typeof image === 'string' && image.startsWith('/uploads')) {
    image = `${BACKEND_BASE}${image}`;
  }

  return {
    actualite_id: item.actualite_id || item.id || null,
    title: item.title || '',
    description: item.description || '',
    content: item.content || '',
    image,
    published_at: item.published_at || item.publishedAt || null,
    status: item.status || '',
    created_at: item.created_at || item.createdAt || null,
    updated_at: item.updated_at || item.updatedAt || null,
    raw: item,
  };
};

export async function getActualites() {
  const res = await api.get('/actualites');
  const data = res.data?.data || res.data || [];
  return Array.isArray(data) ? data.map(normalizeActualite) : [];
}

export async function getActualiteById(id) {
  const res = await api.get(`/actualites/${id}`);
  const data = res.data?.data || res.data || {};
  return normalizeActualite(data);
}

export async function createActualite(payload) {
  // If payload contains a File (image), send as FormData
  if (payload?.imageFile instanceof File) {
    const form = new FormData();
    form.append('image', payload.imageFile);
    form.append('title', payload.title || '');
    form.append('description', payload.description || '');
    form.append('content', payload.content || '');
    if (payload.published_at) form.append('published_at', payload.published_at);
    if (payload.status) form.append('status', payload.status);
    const res = await api.post('/actualites', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    const data = res.data?.data || res.data || {};
    return normalizeActualite(data);
  }
  const res = await api.post('/actualites', payload);
  const data = res.data?.data || res.data || {};
  return normalizeActualite(data);
}

export async function updateActualite(id, payload) {
  if (payload?.imageFile instanceof File) {
    const form = new FormData();
    form.append('image', payload.imageFile);
    if (payload.title !== undefined) form.append('title', payload.title);
    if (payload.description !== undefined) form.append('description', payload.description);
    if (payload.content !== undefined) form.append('content', payload.content);
    if (payload.published_at !== undefined && payload.published_at !== null) form.append('published_at', payload.published_at);
    if (payload.status !== undefined) form.append('status', payload.status);
    const res = await api.put(`/actualites/${id}`, form, { headers: { 'Content-Type': 'multipart/form-data' } });
    const data = res.data?.data || res.data || {};
    return normalizeActualite(data);
  }

  const res = await api.put(`/actualites/${id}`, payload);
  const data = res.data?.data || res.data || {};
  return normalizeActualite(data);
}

export async function deleteActualite(id) {
  return api.delete(`/actualites/${id}`);
}

const actualiteService = {
  getActualites,
  getActualiteById,
  createActualite,
  updateActualite,
  deleteActualite,
};

export default actualiteService;
