const paymentService = require('../services/payment.service');

/*
 * =====================================================
 * GET /api/payments
 * Admin uniquement
 * =====================================================
 */

exports.getAllPayments = async (req, res) => {
  try {
    const payments =
      await paymentService.getAllPayments();

    res.status(200).json(payments);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

/*
 * =====================================================
 * GET /api/payments/:id
 * =====================================================
 */

exports.getPaymentById = async (req, res) => {
  try {
    const payment =
      await paymentService.getPaymentById(
        req.params.id,
        req.user
      );

    res.status(200).json(payment);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

/*
 * =====================================================
 * GET /api/payments/user
 * =====================================================
 */

exports.getPaymentsByUser = async (req, res) => {
  try {
    const payments =
      await paymentService.getPaymentsByUser(
        req.user.user_id
      );

    res.status(200).json(payments);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

/*
 * =====================================================
 * GET /api/payments/registration/:registrationId
 * =====================================================
 */

exports.getPaymentsByRegistrationId = async (
  req,
  res
) => {
  try {
    const payments =
      await paymentService.getPaymentsByRegistrationId(
        req.params.registrationId,
        req.user
      );

    res.status(200).json(payments);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

/*
 * =====================================================
 * POST /api/payments
 *
 * Ancien système de paiement
 * =====================================================
 */

exports.createPayment = async (req, res) => {
  try {
    const payment =
      await paymentService.createPayment(
        req.body,
        req.user
      );

    res.status(201).json(payment);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

/*
 * =====================================================
 * POST /api/payments/create-checkout-session
 *
 * STRIPE CHECKOUT
 * =====================================================
 */

exports.createCheckoutSession = async (
  req,
  res
) => {
  try {
    const { registrationId } = req.body;

    /*
     * Vérification
     */

    if (!registrationId) {
      return res.status(400).json({
        message:
          'registrationId est obligatoire.',
      });
    }

    /*
     * Création de la session Stripe
     */

    const session =
      await paymentService.createCheckoutSession(
        Number(registrationId),
        req.user
      );

    /*
     * Retour frontend
     */

    return res.status(200).json({
      success: true,
      sessionId: session.sessionId,
      url: session.url,
    });

  } catch (error) {

    console.error(
      'Erreur création Checkout Stripe:',
      error
    );

    return res.status(
      error.statusCode || 500
    ).json({
      success: false,
      message:
        error.message ||
        'Erreur lors de la création du paiement Stripe.',
    });
  }
};

/*
 * =====================================================
 * PUT /api/payments/:id
 * Admin uniquement
 * =====================================================
 */

exports.updatePayment = async (
  req,
  res
) => {
  try {
    const payment =
      await paymentService.updatePayment(
        req.params.id,
        req.body
      );

    if (!payment) {
      return res.status(404).json({
        message: 'Paiement introuvable.',
      });
    }

    return res.status(200).json(payment);

  } catch (error) {

    return res.status(
      error.statusCode || 500
    ).json({
      message: error.message,
    });
  }
};

/*
 * =====================================================
 * DELETE /api/payments/:id
 * Admin uniquement
 * =====================================================
 */

exports.deletePayment = async (
  req,
  res
) => {
  try {
    const deleted =
      await paymentService.deletePayment(
        req.params.id
      );

    if (!deleted) {
      return res.status(404).json({
        message: 'Paiement introuvable.',
      });
    }

    return res.status(200).json({
      message: 'Paiement supprimé.',
    });

  } catch (error) {

    return res.status(
      error.statusCode || 500
    ).json({
      message: error.message,
    });
  }
};