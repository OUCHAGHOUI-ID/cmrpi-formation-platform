const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.validateNotification = [
  body('user_id')
    .isInt({ min: 1 })
    .withMessage('Utilisateur invalide.'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Titre requis.')
    .isLength({ max: 150 })
    .withMessage('Titre trop long.'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message requis.'),
  body('is_read')
    .optional()
    .isBoolean()
    .withMessage('Valeur is_read invalide.'),
  handleValidation,
];

exports.validateNotificationUpdate = [
  body('user_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Utilisateur invalide.'),
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Titre requis.')
    .isLength({ max: 150 })
    .withMessage('Titre trop long.'),
  body('message')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Message requis.'),
  body('is_read')
    .optional()
    .isBoolean()
    .withMessage('Valeur is_read invalide.'),
  handleValidation,
];
