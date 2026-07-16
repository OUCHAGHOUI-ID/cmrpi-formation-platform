const express = require('express');
const router = express.Router();

const sessionController = require('../controllers/session.controller');
const sessionValidator = require('../validators/session.validator');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

router.get('/', sessionController.getAllSessions);
router.get('/:id', sessionController.getSessionById);
router.post(
  '/',
  verifyToken,
  isAdmin,
  sessionValidator.validateSession,
  sessionController.createSession
);
router.put(
  '/:id',
  verifyToken,
  isAdmin,
  sessionValidator.validateSession,
  sessionController.updateSession
);
router.delete('/:id', verifyToken, isAdmin, sessionController.deleteSession);

module.exports = router;
