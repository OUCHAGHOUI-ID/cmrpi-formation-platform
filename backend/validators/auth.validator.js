const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.validateRegister = [
  body('first_name').trim().notEmpty().withMessage('Le prénom est requis.'),
  body('last_name').trim().notEmpty().withMessage('Le nom est requis.'),
  body('email').trim().isEmail().withMessage('Email invalide.'),
  body('password').isLength({ min: 6 }).withMessage('Le mot de passe doit être au moins de 6 caractères.'),
  body('phone')
    .optional()
    .isMobilePhone()
    .withMessage('Numéro de téléphone invalide.'),
  body('role_name')
    .optional()
    .isIn(['Administrateur', 'Apprenant'])
    .withMessage('Rôle invalide.'),
  handleValidation,
];

exports.validateLogin = [
  body('email').trim().isEmail().withMessage('Email invalide.'),
  body('password').notEmpty().withMessage('Le mot de passe est requis.'),
  handleValidation,
];
