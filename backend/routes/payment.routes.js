const express = require('express');
const router = express.Router();

const paymentController = require('../controllers/payment.controller');
const paymentValidator = require('../validators/payment.validator');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

router.get('/', verifyToken, isAdmin, paymentController.getAllPayments);
router.get('/user', verifyToken, paymentController.getPaymentsByUser);
router.get('/:id', verifyToken, paymentController.getPaymentById);
router.post('/', verifyToken, paymentValidator.validatePayment, paymentController.createPayment);
router.put('/:id', verifyToken, isAdmin, paymentValidator.validatePaymentStatus, paymentController.updatePayment);
router.delete('/:id', verifyToken, isAdmin, paymentController.deletePayment);

module.exports = router;
