const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

const documentController = require('../controllers/document.controller');
const documentValidator = require('../validators/document.validator');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

const uploadDir = path.join(__dirname, '..', 'uploads', 'documents');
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
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const acceptedMimeTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'application/zip',
      'application/x-zip-compressed',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'image/png',
      'image/jpeg',
      'image/jpg',
    ];

    if (acceptedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Format de fichier invalide. Formats autorisés : PDF, DOC, DOCX, PPT, PPTX, ZIP, RAR, XLSX, PNG, JPG.'));
    }
  },
});

const uploadIfMultipart = (req, res, next) => {
  const contentType = req.headers['content-type'] || '';
  if (contentType.includes('multipart/form-data')) {
    return upload.single('file')(req, res, next);
  }
  return next();
};

router.get('/', verifyToken, isAdmin, documentController.getAllDocuments);
router.get('/:id', verifyToken, documentController.getDocumentById);
router.post('/', verifyToken, isAdmin, uploadIfMultipart, documentValidator.validateDocument, documentController.createDocument);
router.put('/:id', verifyToken, isAdmin, uploadIfMultipart, documentValidator.validateDocument, documentController.updateDocument);
router.delete('/:id', verifyToken, isAdmin, documentController.deleteDocument);

module.exports = router;
