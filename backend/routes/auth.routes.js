const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const authValidator = require('../validators/auth.validator');
const { verifyToken } = require('../middlewares/auth.middleware');

router.post(
    '/register',
    authValidator.validateRegister,
    authController.register
);

router.post(
    '/login',
    authValidator.validateLogin,
    authController.login
);

router.get(
    '/profile',
    verifyToken,
    authController.profile
);

module.exports = router;
