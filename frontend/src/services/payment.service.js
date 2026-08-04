import api from './api';

const paymentService = {

  /*
   * ==========================================
   * ADMIN
   * ==========================================
   */

  async getAdminPayments() {
    const response = await api.get('/payments');

    return response.data?.data ||
      response.data ||
      [];
  },

  /*
   * ==========================================
   * Paiements utilisateur connecté
   * ==========================================
   */

  async getMyPayments() {
    const response = await api.get('/payments/user');

    return response.data?.data ||
      response.data ||
      [];
  },

  /*
   * ==========================================
   * Paiement par ID
   * ==========================================
   */

  async getPaymentById(id) {
    const response = await api.get(
      `/payments/${id}`
    );

    return response.data?.data ||
      response.data ||
      {};
  },

  /*
   * ==========================================
   * Paiements d'une inscription
   * ==========================================
   */

  async getPaymentsByRegistrationId(registrationId) {
    const response = await api.get(
      `/payments/registration/${registrationId}`
    );

    return response.data?.data ||
      response.data ||
      [];
  },

  /*
   * ==========================================
   * STRIPE CHECKOUT
   * ==========================================
   */

  async createCheckoutSession(registrationId) {

    const response = await api.post(
      '/payments/create-checkout-session',
      {
        registrationId: Number(registrationId),
      }
    );

    return response.data?.data ||
      response.data ||
      {};
  },

  /*
   * ==========================================
   * ANCIEN SYSTÈME
   * ==========================================
   *
   * Tu peux conserver cette fonction
   * pour ne pas casser les anciennes
   * fonctionnalités.
   */

  async createPayment(payload) {
    const response = await api.post(
      '/payments',
      payload
    );

    return response.data?.data ||
      response.data ||
      {};
  },

  /*
   * ==========================================
   * UPDATE
   * ==========================================
   */

  async updatePayment(id, payload) {
    const response = await api.put(
      `/payments/${id}`,
      payload
    );

    return response.data?.data ||
      response.data ||
      {};
  },

  /*
   * ==========================================
   * DELETE
   * ==========================================
   */

  async deletePayment(id) {
    return api.delete(
      `/payments/${id}`
    );
  },
};

export default paymentService;