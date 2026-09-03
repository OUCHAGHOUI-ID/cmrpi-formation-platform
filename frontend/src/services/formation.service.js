import api from './api';

let _cacheFormations = null;
let _cacheCategories = null;

const resolveImageUrl = (image) => {
  if (!image) return '';
  if (/^https?:\/\//i.test(image)) return image;

  const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  const baseUrl = apiUrl.replace(/\/api\/?$/, '');

  if (image.startsWith('/')) {
    return `${baseUrl}${image}`;
  }

  return `${baseUrl}/${image}`;
};

const normalizeFormation = (item = {}) => {
  const formationId = item.formation_id || item.id || item._id || null;

  const imageValue = item.image || item.imageUrl || item.thumbnail || item.cover || '';

  return {
    id: formationId,
    formation_id: formationId,
    title: item.title || item.name || '',
    description: item.description || '',
    category_id: item.category_id || item.category?.id || '',
    category_name: item.category_name || item.category?.name || item.category || '',
    price: item.price ?? 0,
    level: item.level || '',
    duration: item.duration || '',
    status: item.status || 'Disponible',
    image: resolveImageUrl(imageValue),
    start_date: item.start_date || null,
    end_date: item.end_date || null,
    created_at: item.created_at || null,
    updated_at: item.updated_at || null,
  };
};

const buildFormData = (values, imageFile, existingImage) => {
  const formData = new FormData();
  const normalizedCategoryId = Number(values.category_id);
  const normalizedPrice = Number(values.price ?? 0);
  const normalizedDuration = Number(values.duration ?? 0);
  const normalizedStatus = values.status === 'Complète' || values.status === 'Complète' ? 'Complète' : values.status || 'Disponible';

  formData.append('title', values.title || '');
  formData.append('description', values.description || '');
  formData.append('category_id', String(Number.isFinite(normalizedCategoryId) ? normalizedCategoryId : 0));
  formData.append('price', String(Number.isFinite(normalizedPrice) ? normalizedPrice : 0));
  formData.append('duration', String(Number.isFinite(normalizedDuration) ? normalizedDuration : 0));
  formData.append('level', values.level || 'Débutant');
  formData.append('status', normalizedStatus);
  formData.append('start_date', values.start_date || new Date().toISOString());
  formData.append('end_date', values.end_date || new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString());

  if (imageFile) {
    formData.append('image', imageFile);
  } else if (existingImage) {
    formData.append('image', existingImage);
  }

  return formData;
};

const formationService = {
  async getFormations() {
    const response = await api.get('/formations');
    console.info('[formations] API response', response.data);
    const data = response.data?.data || response.data || [];
    const mapped = Array.isArray(data) ? data.map(normalizeFormation) : [];
    _cacheFormations = mapped;
    return mapped;
  },

  async getFormationById(id) {
    const response = await api.get(`/formations/${id}`);
    const data = response.data?.data || response.data || {};
    return normalizeFormation(data);
  },

  async createFormation(values, imageFile) {
    const formData = buildFormData(values, imageFile);

    console.info('[formations] POST /api/formations');
    console.info('[formations] headers', {
      Authorization: api.defaults.headers?.common?.Authorization || 'not set',
      'Content-Type': 'multipart/form-data',
    });
    console.info('[formations] body', Object.fromEntries(formData.entries()));

    const response = await api.post('/formations', formData);
    const data = response.data?.data || response.data || {};
    return normalizeFormation(data);
  },

  async updateFormation(id, values, imageFile, existingImage) {
    const formData = buildFormData(values, imageFile, existingImage);

    console.info(`[formations] PUT /api/formations/${id}`);
    console.info('[formations] headers', {
      Authorization: api.defaults.headers?.common?.Authorization || 'not set',
      'Content-Type': 'multipart/form-data',
    });
    console.info('[formations] body', Object.fromEntries(formData.entries()));

    const response = await api.put(`/formations/${id}`, formData);
    const data = response.data?.data || response.data || {};
    return normalizeFormation(data);
  },

  async deleteFormation(id) {
    return api.delete(`/formations/${id}`);
  },

  async getCategories() {
    const response = await api.get('/categories');
    const data = response.data?.data || response.data || [];
    const mapped = Array.isArray(data) ? data : [];
    _cacheCategories = mapped;
    return mapped;
  },
};

formationService.getCachedFormations = () => _cacheFormations;
formationService.getCachedCategories = () => _cacheCategories;

export default formationService;
