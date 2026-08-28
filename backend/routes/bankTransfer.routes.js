const express = require('express');

const bankTransferController = require('../controllers/bankTransfer.controller');
const bankTransferValidator = require('../validators/bankTransfer.validator');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

const router = express.Router();

router.post(
  '/',
  verifyToken,
  bankTransferValidator.validateCreateBankTransfer,
  bankTransferController.create
);

router.get(
  '/my',
  verifyToken,
  bankTransferController.getMine
);

router.get(
  '/',
  verifyToken,
  isAdmin,
  bankTransferController.getAll
);

router.get(
  '/:id',
  verifyToken,
  bankTransferValidator.validateBankTransferId,
  bankTransferController.getById
);

router.put(
  '/:id/validate',
  verifyToken,
  isAdmin,
  bankTransferValidator.validateAdminNote,
  bankTransferController.validate
);

router.put(
  '/:id/reject',
  verifyToken,
  isAdmin,
  bankTransferValidator.validateAdminNote,
  bankTransferController.reject
);

module.exports = router;
