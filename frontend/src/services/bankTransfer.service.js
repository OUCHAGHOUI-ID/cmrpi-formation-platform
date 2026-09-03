import api from './api';

const bankTransferService = {
  async createBankTransfer({ registration_id, amount, currency = 'MAD' }) {
    const response = await api.post('/payments/bank-transfer', {
      registration_id: Number(registration_id),
      amount: Number(amount),
      currency,
    });

    return response.data?.data || response.data || {};
  },

  async getMyBankTransfers() {
    const response = await api.get('/payments/bank-transfer/my');
    const data = response.data?.data || response.data || [];
    return Array.isArray(data) ? data : [];
  },

  async getAllBankTransfers() {
    const response = await api.get('/payments/bank-transfer');
    const data = response.data?.data || response.data || [];
    return Array.isArray(data) ? data : [];
  },

  async getBankTransferById(id) {
    const response = await api.get(`/payments/bank-transfer/${id}`);
    return response.data?.data || response.data || {};
  },

  async validateBankTransfer(id, adminNote = null) {
    const response = await api.put(`/payments/bank-transfer/${id}/validate`, {
      admin_note: adminNote,
    });

    return response.data?.data || response.data || {};
  },

  async rejectBankTransfer(id, adminNote = null) {
    const response = await api.put(`/payments/bank-transfer/${id}/reject`, {
      admin_note: adminNote,
    });

    return response.data?.data || response.data || {};
  },
};

export default bankTransferService;
