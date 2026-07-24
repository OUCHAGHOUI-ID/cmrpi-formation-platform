const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.validateCreateUser = [
  body('first_name').trim().notEmpty().withMessage('Le prénom est requis.'),
  body('last_name').trim().notEmpty().withMessage('Le nom est requis.'),
  body('email').trim().isEmail().withMessage('Email invalide.'),
  body('password').isLength({ min: 6 }).withMessage('Le mot de passe doit être au moins de 6 caractères.'),
  body('phone').optional().isMobilePhone().withMessage('Numéro de téléphone invalide.'),
  body('address').trim().notEmpty().withMessage('L’adresse est requise.'),
  body('role').trim().isIn(['Administrateur', 'Apprenant']).withMessage('Rôle invalide.'),
  body('status').trim().isIn(['actif', 'inactif']).withMessage('Statut invalide.'),
  body('photo_url').optional().isURL().withMessage('URL de photo invalide.'),
  handleValidation,
];

exports.validateUpdateUser = [
  body('first_name').optional().trim().notEmpty().withMessage('Le prénom ne peut pas être vide.'),
  body('last_name').optional().trim().notEmpty().withMessage('Le nom ne peut pas être vide.'),
  body('email').optional().trim().isEmail().withMessage('Email invalide.'),
  body('phone').optional().isMobilePhone().withMessage('Numéro de téléphone invalide.'),
  body('address').optional().trim(),
  body('role').optional().trim().isIn(['Administrateur', 'Apprenant']).withMessage('Rôle invalide.'),
  body('status').optional().trim().isIn(['actif', 'inactif']).withMessage('Statut invalide.'),
  handleValidation,
];
