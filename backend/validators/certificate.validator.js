const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.validateCertificate = [
  body('registration_id')
    .isInt({ min: 1 })
    .withMessage('Inscription invalide.'),
  body('certificate_number')
    .if((value, { req }) => req.method === 'PUT' || value !== undefined)
    .trim()
    .notEmpty()
    .withMessage('Numéro de certificat requis.')
    .isLength({ max: 100 })
    .withMessage('Le numéro de certificat est trop long.'),
  body('issue_date')
    .optional()
    .isISO8601()
    .withMessage('Date d’émission invalide.'),
  body('pdf_url')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Chemin PDF invalide.'),
  handleValidation,
];
