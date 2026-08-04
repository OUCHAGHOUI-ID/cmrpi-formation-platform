const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.validateRegistration = [
  body('session_id')
    .isInt({ min: 1 })
    .withMessage('Session invalide.'),
  body('formation_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Formation invalide.'),
  body('status')
    .optional()
    .isIn([
      'En attente',
      'Confirmée',
      'Annulée',
      'Refusée',
    ])
    .withMessage('Statut invalide.'),
  handleValidation,
];
