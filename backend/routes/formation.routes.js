const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

const formationController = require('../controllers/formation.controller');
const formationValidator = require('../validators/formation.validator');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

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

router.get('/', formationController.getAllFormations);
router.get('/:id', formationController.getFormationById);
router.post(
  '/',
  verifyToken,
  isAdmin,
  uploadIfMultipart,
  formationValidator.validateFormation,
  formationController.createFormation
);
router.put(
  '/:id',
  verifyToken,
  isAdmin,
  uploadIfMultipart,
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
