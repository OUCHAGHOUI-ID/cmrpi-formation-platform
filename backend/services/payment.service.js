const stripe = require('../config/stripe');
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

exports.getPaymentsByRegistrationId = async (registrationId, user) => {
  const payments = await paymentModel.getPaymentsByRegistrationId(registrationId);
  if (!Array.isArray(payments) || payments.length === 0) {
    return [];
  }

  const checkUserId = payments[0].user_id;
  if (user.role_name !== 'Administrateur' && checkUserId !== user.user_id) {
    const error = new Error('Action non autorisée.');
    error.statusCode = 403;
    throw error;
  }

  return payments;
};

exports.createPayment = async (data, user) => {
  const registration = await registrationModel.getByIdWithDetails(data.registration_id);
  if (!registration) {
    const error = new Error('Inscription introuvable.');
    error.statusCode = 404;
    throw error;
  }

  if (registration.user_id !== user.user_id) {
    const error = new Error('Action non autorisée.');
    error.statusCode = 403;
    throw error;
  }

  const existingPayment = await paymentModel.findByRegistrationId(data.registration_id);
  const isAlreadyPaid = existingPayment && ['payé', 'paid', 'validé', 'valide'].includes(
    String(existingPayment.status || '').toLowerCase()
  );

  if (isAlreadyPaid) {
    const error = new Error('Cette inscription est déjà payée.');
    error.statusCode = 409;
    throw error;
  }

  const expectedAmount = Number(registration.formation_price ?? 0);
  const providedAmount = Number(data.amount);

  if (Number.isNaN(providedAmount) || providedAmount !== expectedAmount) {
    const error = new Error('Montant invalide. Le montant doit correspondre au prix de la formation.');
    error.statusCode = 400;
    throw error;
  }

  const paymentData = {
    registration_id: data.registration_id,
    amount: expectedAmount,
    payment_method: data.payment_method,
    transaction_reference: 'PAY-' + Date.now(),
    status: 'Payé',
  };

  const payment = await paymentModel.createPayment(paymentData);
  await registrationModel.updateStatus(data.registration_id, 'Confirmée');

  return payment;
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
exports.createCheckoutSession = async (registrationId, user) => {
  const registration =
    await registrationModel.getByIdWithDetails(registrationId);

  if (!registration) {
    const error = new Error('Inscription introuvable.');
    error.statusCode = 404;
    throw error;
  }

  if (registration.user_id !== user.user_id) {
    const error = new Error('Action non autorisée.');
    error.statusCode = 403;
    throw error;
  }

  const existingPayment =
    await paymentModel.findByRegistrationId(registrationId);

  const isAlreadyPaid =
    existingPayment &&
    ['payé', 'paid', 'validé', 'valide'].includes(
      String(existingPayment.status || '').toLowerCase()
    );

  if (isAlreadyPaid) {
    const error = new Error('Cette inscription est déjà payée.');
    error.statusCode = 409;
    throw error;
  }

  const amount = Number(registration.formation_price);

  if (!Number.isFinite(amount) || amount <= 0) {
    const error = new Error('Prix de formation invalide.');
    error.statusCode = 400;
    throw error;
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',

    line_items: [
      {
        price_data: {
          currency: 'mad',
          product_data: {
            name:
              registration.formation_name ||
              'Formation CMRPI',
          },
          unit_amount: Math.round(amount * 100),
        },
        quantity: 1,
      },
    ],

    metadata: {
      registration_id: String(registrationId),
      user_id: String(user.user_id),
    },

    success_url:
      `${process.env.FRONTEND_URL}/registration-confirmation/${registrationId}?payment=success`,

    cancel_url:
      `${process.env.FRONTEND_URL}/payment/${registrationId}?payment=cancelled`,
  });

  return {
    sessionId: session.id,
    url: session.url,
  };
};