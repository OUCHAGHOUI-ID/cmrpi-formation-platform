const express = require('express');

const router = express.Router();

const contactController = require('../controllers/contact.controller');
const contactValidator = require('../validators/contact.validator');

const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

/*
====================================
 VISITEUR PUBLIC
====================================
*/

// Pas besoin de connexion
router.post(
  '/',
  contactValidator.validateContact,
  contactController.createMessage
);


/*
====================================
 ADMIN
====================================
*/

// Voir tous les messages
router.get(
  '/',
  verifyToken,
  isAdmin,
  contactController.getAllMessages
);

// Voir un message
router.get(
  '/:id',
  verifyToken,
  isAdmin,
  contactController.getMessageById
);

// Modifier le statut
router.put(
  '/:id/status',
  verifyToken,
  isAdmin,
  contactValidator.validateStatus,
  contactController.updateMessageStatus
);

// Supprimer
router.delete(
  '/:id',
  verifyToken,
  isAdmin,
  contactController.deleteMessage
);

module.exports = router;