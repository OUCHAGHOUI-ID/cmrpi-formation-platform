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

exports.validateProfileUpdate = [
  body('first_name').optional().trim().notEmpty().withMessage('Le prénom ne peut pas être vide.'),
  body('last_name').optional().trim().notEmpty().withMessage('Le nom ne peut pas être vide.'),
  body('email').optional().trim().isEmail().withMessage('Email invalide.'),
  body('phone').optional().isMobilePhone().withMessage('Numéro de téléphone invalide.'),
  body('address').optional().trim(),
  handleValidation,
];

exports.validateChangePassword = [
  body('current_password').notEmpty().withMessage('Le mot de passe actuel est requis.'),
  body('new_password').isLength({ min: 6 }).withMessage('Le nouveau mot de passe doit être au moins de 6 caractères.'),
  body('confirm_password')
    .custom((value, { req }) => value === req.body.new_password)
    .withMessage('La confirmation ne correspond pas.'),
  handleValidation,
];
