const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array(),
    });
  }

  next();
};

exports.validateContact = [
  body('first_name')
    .trim()
    .notEmpty()
    .withMessage('Le prénom est requis.')
    .isLength({ max: 100 })
    .withMessage('Le prénom est trop long.'),

  body('last_name')
    .trim()
    .notEmpty()
    .withMessage('Le nom est requis.')
    .isLength({ max: 100 })
    .withMessage('Le nom est trop long.'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('L’adresse email est requise.')
    .isEmail()
    .withMessage('Adresse email invalide.')
    .normalizeEmail(),

  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 30 })
    .withMessage('Le numéro de téléphone est trop long.'),

  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Le sujet est requis.')
    .isLength({ max: 200 })
    .withMessage('Le sujet est trop long.'),

  body('message')
    .trim()
    .notEmpty()
    .withMessage('Le message est requis.')
    .isLength({ min: 10 })
    .withMessage('Le message doit contenir au moins 10 caractères.'),

  handleValidation,
];

exports.validateStatus = [
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Le statut est requis.')
    .isIn(['Nouveau', 'Lu', 'Traité'])
    .withMessage('Statut invalide.'),

  handleValidation,
];