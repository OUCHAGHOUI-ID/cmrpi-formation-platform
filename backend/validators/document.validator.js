const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.validateDocument = [
  body('registration_id')
    .isInt({ min: 1 })
    .withMessage('Inscription invalide.'),
  body('document_name')
    .trim()
    .notEmpty()
    .withMessage('Nom du document requis.')
    .isLength({ max: 150 })
    .withMessage('Le nom du document est trop long.'),
  body('file_url')
    .trim()
    .notEmpty()
    .withMessage('URL du fichier requise.')
    .isLength({ max: 1000 })
    .withMessage('URL du fichier est trop longue.'),
  body('document_type')
    .trim()
    .notEmpty()
    .withMessage('Type de document requis.')
    .isLength({ max: 50 })
    .withMessage('Type de document invalide.'),
  handleValidation,
];
