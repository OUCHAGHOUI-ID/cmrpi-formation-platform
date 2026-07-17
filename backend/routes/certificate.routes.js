const express = require('express');
const router = express.Router();

const certificateController = require('../controllers/certificate.controller');
const certificateValidator = require('../validators/certificate.validator');
const { verifyToken } = require('../middlewares/auth.middleware');
const { isAdmin } = require('../middlewares/admin.middleware');

router.get('/', verifyToken, isAdmin, certificateController.getAllCertificates);
router.get('/:id', verifyToken, certificateController.getCertificateById);
router.post('/', verifyToken, isAdmin, certificateValidator.validateCertificate, certificateController.createCertificate);
router.put('/:id', verifyToken, isAdmin, certificateValidator.validateCertificate, certificateController.updateCertificate);
router.delete('/:id', verifyToken, isAdmin, certificateController.deleteCertificate);

module.exports = router;
