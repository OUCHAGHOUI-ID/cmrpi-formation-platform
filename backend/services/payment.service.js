const paymentModel = require('../models/payment.model');
const registrationModel = require('../models/registration.model');

exports.getAllPayments = async () => {
  return await paymentModel.getAllPayments();
};

exports.getPaymentsByUser = async (userId) => {
  return await paymentModel.getPaymentsByUser(userId);
};

exports.getPaymentById = async (paymentId, user) => {
  const payment = await paymentModel.getPaymentById(paymentId);
  if (!payment) {
    const error = new Error('Paiement introuvable.');
    error.statusCode = 404;
    throw error;
  }

  if (user.role_name !== 'Administrateur' && payment.user_id !== user.user_id) {
    const error = new Error('Action non autorisée.');
    error.statusCode = 403;
    throw error;
  }

  return payment;
};

exports.createPayment = async (data) => {
  const registration = await registrationModel.getById(data.registration_id);
  if (!registration) {
    const error = new Error('Inscription introuvable.');
    error.statusCode = 404;
    throw error;
  }

  const existingPayment = await paymentModel.findByRegistrationId(data.registration_id);
  if (existingPayment) {
    const error = new Error('Cette inscription possède déjà un paiement.');
    error.statusCode = 409;
    throw error;
  }

  data.transaction_reference = 'PAY-' + Date.now();

  return await paymentModel.createPayment(data);
};

exports.updatePayment = async (paymentId, data) => {
  const payment = await paymentModel.getPaymentById(paymentId);
  if (!payment) {
    const error = new Error('Paiement introuvable.');
    error.statusCode = 404;
    throw error;
  }

  const normalizedData = {
    amount: data.amount,
    payment_method: data.payment_method ?? data.method,
    transaction_reference: data.transaction_reference ?? data.reference,
    status: data.status,
  };

  const updatedPayment = await paymentModel.updatePayment(paymentId, normalizedData);

  if (['Payé', 'Validé'].includes(normalizedData.status)) {
    await registrationModel.updateStatus(payment.registration_id, 'Confirmée');
  }

  return updatedPayment;
};

exports.deletePayment = async (paymentId) => {
  const payment = await paymentModel.getPaymentById(paymentId);
  if (!payment) {
    const error = new Error('Paiement introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await paymentModel.deletePayment(paymentId);
};
