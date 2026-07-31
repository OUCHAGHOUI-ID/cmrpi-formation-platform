import api from './api';

const normalizeSession = (item = {}) => {
  const sessionId = item.session_id || item.id || null;

  return {
    id: sessionId,
    session_id: sessionId,
    formation_id: item.formation_id ?? null,
    session_name: item.session_name || '',
    start_date: item.start_date || null,
    end_date: item.end_date || null,
    max_places: Number(item.max_places ?? 0),
    available_places: Number(item.available_places ?? 0),
    status: item.status || 'Ouverte',
    formation_title: item.formation_title || item.formation?.title || '',
    description: item.description || item.formation?.description || '',
    category: item.category || item.formation?.category_name || item.formation?.category || '',
    image: item.image || item.formation?.image || '',
    location: item.location || item.formation?.location || item.lieu || '',
    created_at: item.created_at || null,
    updated_at: item.updated_at || null,
  };
};

const sessionService = {
  async getSessions() {
    const response = await api.get('/sessions');
    const data = response.data?.data || response.data || [];
    return Array.isArray(data) ? data.map(normalizeSession) : [];
  },

  async getSessionById(id) {
    const response = await api.get(`/sessions/${id}`);
    const data = response.data?.data || response.data || {};
    return normalizeSession(data);
  },

  async createSession(values) {
    const response = await api.post('/sessions', values);
    const data = response.data?.data || response.data || {};
    return normalizeSession(data);
  },

  async updateSession(id, values) {
    const response = await api.put(`/sessions/${id}`, values);
    const data = response.data?.data || response.data || {};
    return normalizeSession(data);
  },

  async deleteSession(id) {
    return api.delete(`/sessions/${id}`);
  },
};

export default sessionService;

