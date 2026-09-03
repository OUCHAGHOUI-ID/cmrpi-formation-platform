const express = require('express');

const router = express.Router();

const paymentController = require('../controllers/payment.controller');
const webhookController = require('../controllers/payment.webhook.controller');
const bankTransferRoutes = require('./bankTransfer.routes');

const paymentValidator = require('../validators/payment.validator');

const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

router.use('/bank-transfer', bankTransferRoutes);

/*
=====================================================
STRIPE WEBHOOK
=====================================================

IMPORTANT :
- Pas de verifyToken
- Pas de isAdmin
- Pas de express.raw() ici
- express.raw() est déjà configuré dans app.js
=====================================================
*/

router.post(
  '/webhook',
  webhookController.handleStripeWebhook
);


/*
=====================================================
GET ALL PAYMENTS - ADMIN
=====================================================
*/

router.get(
  '/',
  verifyToken,
  isAdmin,
  paymentController.getAllPayments
);


/*
=====================================================
GET PAYMENTS OF CONNECTED USER
=====================================================
*/

router.get(
  '/user',
  verifyToken,
  paymentController.getPaymentsByUser
);


/*
=====================================================
GET PAYMENTS BY REGISTRATION
=====================================================
*/

router.get(
  '/registration/:registrationId',
  verifyToken,
  paymentController.getPaymentsByRegistrationId
);


/*
=====================================================
STRIPE CHECKOUT SESSION
=====================================================
*/

router.post(
  '/create-checkout-session',
  verifyToken,
  paymentController.createCheckoutSession
);


/*
=====================================================
GET PAYMENT BY ID
=====================================================
*/

router.get(
  '/:id',
  verifyToken,
  paymentController.getPaymentById
);


/*
=====================================================
CREATE PAYMENT - ANCIEN SYSTEM
=====================================================
*/

router.post(
  '/',
  verifyToken,
  paymentValidator.validatePayment,
  paymentController.createPayment
);


/*
=====================================================
UPDATE PAYMENT - ADMIN
=====================================================
*/

router.put(
  '/:id',
  verifyToken,
  isAdmin,
  paymentValidator.validatePaymentStatus,
  paymentController.updatePayment
);


/*
=====================================================
DELETE PAYMENT - ADMIN
=====================================================
*/

router.delete(
  '/:id',
  verifyToken,
  isAdmin,
  paymentController.deletePayment
);


module.exports = router;