import api from './api';

const paymentService = {
	async getAdminPayments() {
		const response = await api.get('/payments');
		return response.data?.data || response.data || [];
	},

	async getMyPayments() {
		const response = await api.get('/payments/user');
		return response.data?.data || response.data || [];
	},

	async getPaymentById(id) {
		const response = await api.get(`/payments/${id}`);
		return response.data?.data || response.data || {};
	},

	async updatePayment(id, payload) {
		const response = await api.put(`/payments/${id}`, payload);
		return response.data?.data || response.data || {};
	},

	async deletePayment(id) {
		return api.delete(`/payments/${id}`);
	},
};

export default paymentService;
