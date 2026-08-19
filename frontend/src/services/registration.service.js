import api from './api';

let _cacheMyRegistrations = null;
let _cacheAdminRegistrations = null;

const registrationService = {
  async getMyRegistrations() {
    const response = await api.get('/registrations');
    const data = response.data?.data || response.data || [];
    _cacheMyRegistrations = Array.isArray(data) ? data : [];
    return _cacheMyRegistrations;
  },

  async getRegistrationById(registrationId) {
    const registrations = await this.getMyRegistrations();
    if (!Array.isArray(registrations)) return null;
    return registrations.find((registration) => String(registration.registration_id || registration.id) === String(registrationId)) || null;
  },

  async getAdminRegistrations() {
    const response = await api.get('/registrations/admin');
    const data = response.data?.data || response.data || [];
    _cacheAdminRegistrations = Array.isArray(data) ? data : [];
    return _cacheAdminRegistrations;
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

registrationService.getCachedMyRegistrations = () => _cacheMyRegistrations;
registrationService.getCachedAdminRegistrations = () => _cacheAdminRegistrations;

export default registrationService;
