const express = require('express');

const router = express.Router();

const actualiteController = require('../controllers/actualite.controller');

const {
  validateActualiteId,
  validateCreateActualite,
  validateUpdateActualite,
} = require('../validators/actualite.validator');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

// =====================================================
// GET TOUTES LES ACTUALITÉS
// GET /api/actualites
// =====================================================

router.get(
  '/',
  actualiteController.getAllActualites
);

// =====================================================
// GET UNE ACTUALITÉ
// GET /api/actualites/:id
// =====================================================

router.get(
  '/:id',
  validateActualiteId,
  actualiteController.getActualiteById
);

// =====================================================
// CRÉER UNE ACTUALITÉ
// POST /api/actualites
// =====================================================

router.post(
  '/',
  verifyToken,
  isAdmin,
  validateCreateActualite,
  actualiteController.createActualite
);

// =====================================================
// MODIFIER UNE ACTUALITÉ
// PUT /api/actualites/:id
// =====================================================

router.put(
  '/:id',
  verifyToken,
  isAdmin,
  validateActualiteId,
  validateUpdateActualite,
  actualiteController.updateActualite
);

// =====================================================
// SUPPRIMER UNE ACTUALITÉ
// DELETE /api/actualites/:id
// =====================================================

router.delete(
  '/:id',
  verifyToken,
  isAdmin,
  validateActualiteId,
  actualiteController.deleteActualite
);

module.exports = router;