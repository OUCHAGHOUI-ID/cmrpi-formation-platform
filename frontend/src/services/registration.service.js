import api from './api';

const registrationService = {
  async getMyRegistrations() {
    const response = await api.get('/registrations');
    return response.data?.data || response.data || [];
  },

  async getRegistrationById(registrationId) {
    const registrations = await this.getMyRegistrations();
    if (!Array.isArray(registrations)) return null;
    return registrations.find((registration) => String(registration.registration_id || registration.id) === String(registrationId)) || null;
  },

  async getAdminRegistrations() {
    const response = await api.get('/registrations/admin');
    return response.data?.data || response.data || [];
  },

  async createRegistration(sessionId, formationId) {
    const payload = { session_id: sessionId };
    if (formationId) {
      payload.formation_id = formationId;
    }
    const response = await api.post('/registrations', payload);
    return response.data?.data || response.data || response.data?.registration || response.data;
  },

  async updateRegistrationStatus(id, status) {
    return api.put(`/registrations/${id}/status`, { status });
  },

  async deleteRegistration(id) {
    return api.delete(`/registrations/${id}`);
  },
};

export default registrationService;
