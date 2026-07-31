import api from './api';

const registrationService = {
  async getMyRegistrations() {
    const response = await api.get('/registrations');
    return response.data?.data || response.data || [];
  },

  async getAdminRegistrations() {
    const response = await api.get('/registrations/admin');
    return response.data?.data || response.data || [];
  },

  async updateRegistrationStatus(id, status) {
    return api.put(`/registrations/${id}/status`, { status });
  },

  async deleteRegistration(id) {
    return api.delete(`/registrations/${id}`);
  },
};

export default registrationService;
