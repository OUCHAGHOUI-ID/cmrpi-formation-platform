const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const router = express.Router();

const profileController = require('../controllers/profile.controller');
const profileValidator = require('../validators/profile.validator');
const { verifyToken } = require('../middlewares/auth.middleware');

// Setup upload directory and multer storage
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
		const acceptedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
		if (acceptedMimeTypes.includes(file.mimetype)) {
			cb(null, true);
		} else {
			cb(new Error('Format de fichier invalide. Formats autorisés : JPG, JPEG, PNG, WebP.'));
		}
	},
});

// If request is multipart/form-data, handle file upload here and skip the JSON validator route below
const handleMultipartOnly = (req, res, next) => {
	const contentType = req.headers['content-type'] || '';
	if (contentType.includes('multipart/form-data')) {
		return upload.single('photo')(req, res, next);
	}
	return next();
};

router.get('/', verifyToken, profileController.getProfile);

// Multipart requests (photo upload) will be handled here first (multer populates req.file)
router.put('/', verifyToken, handleMultipartOnly, profileController.updateProfile);

// JSON requests for profile update (validated)
router.put('/', verifyToken, profileValidator.validateProfile, profileController.updateProfile);

router.put('/password', verifyToken, profileValidator.validatePassword, profileController.updatePassword);

module.exports = router;
