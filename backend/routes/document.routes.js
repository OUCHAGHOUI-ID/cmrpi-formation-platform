const express = require('express');
const router = express.Router();

const documentController = require('../controllers/document.controller');
const documentValidator = require('../validators/document.validator');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

router.get('/', verifyToken, isAdmin, documentController.getAllDocuments);
router.get('/:id', verifyToken, documentController.getDocumentById);
router.post('/', verifyToken, isAdmin, documentValidator.validateDocument, documentController.createDocument);
router.put('/:id', verifyToken, isAdmin, documentValidator.validateDocument, documentController.updateDocument);
router.delete('/:id', verifyToken, isAdmin, documentController.deleteDocument);

module.exports = router;
