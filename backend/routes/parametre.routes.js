const express = require('express');
const router = express.Router();

const parametreController = require('../controllers/parametre.controller');
const { validateParametre } = require('../validators/parametre.validator');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

router.get('/', parametreController.getAllParametres);
router.get('/:id', parametreController.getParametreById);

router.post(
  '/',
  verifyToken,
  isAdmin,
  validateParametre,
  parametreController.createParametre
);

router.put(
  '/:id',
  verifyToken,
  isAdmin,
  validateParametre,
  parametreController.updateParametre
);

router.delete(
  '/:id',
  verifyToken,
  isAdmin,
  parametreController.deleteParametre
);

module.exports = router;