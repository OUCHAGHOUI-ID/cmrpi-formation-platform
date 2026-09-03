import api from './api';

const parametreService = {
  async getParametres() {
    const response = await api.get('/parametres');
    return response.data?.data || response.data;
  },

  async getParametreById(id) {
    const response = await api.get(`/parametres/${id}`);
    return response.data?.data || response.data;
  },

  async createParametre(data) {
    const response = await api.post('/parametres', data);
    return response.data?.data || response.data;
  },

  async updateParametre(id, data) {
    const response = await api.put(`/parametres/${id}`, data);
    return response.data?.data || response.data;
  },

  async deleteParametre(id) {
    const response = await api.delete(`/parametres/${id}`);
    return response.data?.data || response.data;
  },
};

export default parametreService;