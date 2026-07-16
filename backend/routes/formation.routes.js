const express = require('express');
const router = express.Router();

const formationController = require('../controllers/formation.controller');
const formationValidator = require('../validators/formation.validator');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

router.get('/', formationController.getAllFormations);
router.get('/:id', formationController.getFormationById);
router.post(
  '/',
  verifyToken,
  isAdmin,
  formationValidator.validateFormation,
  formationController.createFormation
);
router.put(
  '/:id',
  verifyToken,
  isAdmin,
  formationValidator.validateFormation,
  formationController.updateFormation
);
router.delete(
  '/:id',
  verifyToken,
  isAdmin,
  formationController.deleteFormation
);

module.exports = router;
