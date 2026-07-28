const express = require('express');
const router = express.Router();

const profileController = require('../controllers/profile.controller');
const profileValidator = require('../validators/profile.validator');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/', verifyToken, profileController.getProfile);
router.put('/', verifyToken, profileValidator.validateProfile, profileController.updateProfile);
router.put('/password', verifyToken, profileValidator.validatePassword, profileController.updatePassword);

module.exports = router;
