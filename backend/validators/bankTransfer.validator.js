const { body, param, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Données invalides.',
      errors: errors.array(),
    });
  }
  next();
};

exports.validateCreateBankTransfer = [
  body('registration_id')
    .isInt({ min: 1 })
    .withMessage('Inscription invalide.'),
  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('Montant invalide.'),
  body('currency')
    .optional()
    .trim()
    .toUpperCase()
    .isIn(['MAD'])
    .withMessage('Devise invalide.'),
  body('proof_file')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Preuve de paiement invalide.'),
  body('status')
    .not()
    .exists()
    .withMessage('Le statut est géré par le backend.'),
  handleValidation,
];

exports.validateBankTransferId = [
  param('id').isInt({ min: 1 }).withMessage('Identifiant invalide.'),
  handleValidation,
];

exports.validateAdminNote = [
  param('id').isInt({ min: 1 }).withMessage('Identifiant invalide.'),
  body('admin_note')
    .optional({ values: 'null' })
    .isString()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Note administrative invalide.'),
  handleValidation,
];
