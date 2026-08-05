const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

const documentController = require('../controllers/document.controller');
const documentValidator = require('../validators/document.validator');

const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');


// =====================================================
// DOSSIER UPLOAD
// =====================================================

const uploadDir = path.join(
  __dirname,
  '..',
  'uploads',
  'documents'
);

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, {
    recursive: true,
  });
}


// =====================================================
// CONFIGURATION MULTER
// =====================================================

const storage = multer.diskStorage({

  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {

    const safeName =
      file.originalname.replace(
        /[^a-zA-Z0-9.-]/g,
        '_'
      );

    const uniqueSuffix =
      `${Date.now()}-${Math.round(
        Math.random() * 1e9
      )}`;

    const extension =
      path.extname(safeName);

    const basename =
      path.basename(
        safeName,
        extension
      );

    cb(
      null,
      `${basename}-${uniqueSuffix}${extension}`
    );
  },

});


// =====================================================
// CONFIGURATION UPLOAD
// =====================================================

const upload = multer({

  storage,

  limits: {
    fileSize: 20 * 1024 * 1024,
  },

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


    if (
      acceptedMimeTypes.includes(
        file.mimetype
      )
    ) {

      cb(null, true);

    } else {

      cb(
        new Error(
          'Format de fichier invalide. Formats autorisés : PDF, DOC, DOCX, PPT, PPTX, ZIP, XLSX, PNG, JPG.'
        )
      );

    }

  },

});


// =====================================================
// MIDDLEWARE UPLOAD OPTIONNEL
// =====================================================

const uploadIfMultipart = (
  req,
  res,
  next
) => {

  const contentType =
    req.headers['content-type'] || '';


  if (
    contentType.includes(
      'multipart/form-data'
    )
  ) {

    return upload.single('file')(
      req,
      res,
      next
    );

  }


  next();
};


// =====================================================
// GET DOCUMENTS
// =====================================================
//
// Admin : tous les documents
// Apprenant : uniquement les documents
// de ses formations
//
// =====================================================

router.get(
  '/',
  verifyToken,
  documentController.getAllDocuments
);


// =====================================================
// GET DOCUMENT PAR ID
// =====================================================

router.get(
  '/:id',
  verifyToken,
  documentController.getDocumentById
);


// =====================================================
// AJOUT DOCUMENT
// ADMIN UNIQUEMENT
// =====================================================
//
// FormData attendu :
//
// formation_id = 1
// title = Support JavaScript
// file = support.pdf
//
// =====================================================

router.post(
  '/',
  verifyToken,
  isAdmin,
  uploadIfMultipart,
  documentValidator.validateDocument,
  documentController.createDocument
);


// =====================================================
// MODIFIER DOCUMENT
// ADMIN UNIQUEMENT
// =====================================================

router.put(
  '/:id',
  verifyToken,
  isAdmin,
  uploadIfMultipart,
  documentValidator.validateDocument,
  documentController.updateDocument
);


// =====================================================
// SUPPRIMER DOCUMENT
// ADMIN UNIQUEMENT
// =====================================================

router.delete(
  '/:id',
  verifyToken,
  isAdmin,
  documentController.deleteDocument
);


module.exports = router;