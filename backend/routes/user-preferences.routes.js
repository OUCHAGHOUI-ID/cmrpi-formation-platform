const express = require('express');
const router = express.Router();

const userPreferencesController = require('../controllers/user-preferences.controller');
const userController = require('../controllers/user.controller');
const { validatePreferencesUpdate } = require('../validators/user-preferences.validator');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/preferences', verifyToken, userPreferencesController.getMyPreferences);
router.put(
	'/preferences',
	verifyToken,
	validatePreferencesUpdate,
	userPreferencesController.updateMyPreferences
);

router.delete('/account', verifyToken, userController.deactivateMyAccount);

module.exports = router;