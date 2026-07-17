const express = require('express');
const router = express.Router();

const registrationController = require('../controllers/registration.controller');
const registrationValidator = require('../validators/registration.validator');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

router.get(
  '/',
  verifyToken,
  registrationController.getMyRegistrations
);

router.get(
  '/admin',
  verifyToken,
  isAdmin,
  registrationController.getAllRegistrations
);

router.post(
  '/',
  verifyToken,
  registrationValidator.validateRegistration,
  registrationController.createRegistration
);

router.put(
  '/:id/status',
  verifyToken,
  isAdmin,
  registrationController.updateRegistrationStatus
);

router.delete('/:id', verifyToken, registrationController.cancelRegistration);

module.exports = router;
