const express = require('express');

const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = path.extname(safeName);
    const basename = path.basename(safeName, extension);
    cb(null, `${basename}-${uniqueSuffix}${extension}`);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const acceptedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (acceptedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Format de fichier invalide. Formats autorisés : JPG, JPEG, PNG, WEBP.'));
    }
  },
});

const uploadIfMultipart = (req, res, next) => {
  const contentType = req.headers['content-type'] || '';
  if (contentType.includes('multipart/form-data')) {
    return upload.single('image')(req, res, next);
  }
  return next();
};

const temoignageController = require('../controllers/temoignage.controller');
const {
  validateTemoignageId,
  validateCreateTemoignage,
  validateUpdateTemoignage,
} = require('../validators/temoignage.validator');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

// =====================================================
// GET TOUTES LES TÉMOIGNAGES
// GET /api/temoignages
// (admin only)
// =====================================================

router.get('/', verifyToken, isAdmin, temoignageController.getAllTemoignages);

// =====================================================
// GET TÉMOIGNAGES PUBLIÉS
// GET /api/temoignages/publies
// (public, sans auth)
// =====================================================

router.get('/publies', temoignageController.getPublishedTemoignages);

// =====================================================
// GET UN TÉMOIGNAGE
// GET /api/temoignages/:id
// (admin only)
// =====================================================

// route accessible to authenticated user to retrieve their own testimonials
router.get('/me', verifyToken, temoignageController.getMyTemoignages);

router.get('/:id', verifyToken, isAdmin, validateTemoignageId, temoignageController.getTemoignageById);

// =====================================================
// CRÉER UN TÉMOIGNAGE
// POST /api/temoignages
// (apprenant authenticated)
// =====================================================

router.post('/', verifyToken, uploadIfMultipart, validateCreateTemoignage, temoignageController.createTemoignage);

// =====================================================
// MODIFIER UN TÉMOIGNAGE
// PUT /api/temoignages/:id
// (admin only)
// =====================================================

router.put('/:id', verifyToken, isAdmin, validateTemoignageId, uploadIfMultipart, validateUpdateTemoignage, temoignageController.updateTemoignage);

// =====================================================
// SUPPRIMER UN TÉMOIGNAGE
// DELETE /api/temoignages/:id
// (admin only)
// =====================================================

router.delete('/:id', verifyToken, isAdmin, validateTemoignageId, temoignageController.deleteTemoignage);

module.exports = router;
