const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.validateProfile = [
  body('first_name').trim().notEmpty().withMessage('Le prénom est requis.'),
  body('last_name').trim().notEmpty().withMessage('Le nom est requis.'),
  body('phone').optional().isMobilePhone().withMessage('Numéro de téléphone invalide.'),
  body('address').optional().trim(),
  body('profile_image').optional().trim(),
  handleValidation,
];

exports.validatePassword = [
  body('current_password').notEmpty().withMessage('Le mot de passe actuel est requis.'),
  body('new_password').isLength({ min: 6 }).withMessage('Le nouveau mot de passe doit contenir au moins 6 caractères.'),
  handleValidation,
];
