const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.validateSession = [
  body('formation_id')
    .isInt({ min: 1 })
    .withMessage('Formation invalide.'),

  body('session_name')
    .trim()
    .notEmpty()
    .withMessage('Le nom de la session est obligatoire.')
    .isLength({ max: 150 })
    .withMessage('Le nom de la session ne doit pas dépasser 150 caractères.'),

  body('start_date')
    .isISO8601()
    .withMessage('Date de début invalide.'),

  body('end_date')
    .isISO8601()
    .withMessage('Date de fin invalide.'),

  body('max_places')
    .isInt({ min: 1 })
    .withMessage('Le nombre maximum de places doit être supérieur à 0.'),

  body('available_places')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Le nombre de places disponibles est invalide.'),

  body('available_places').custom((value, { req }) => {
    if (value !== undefined && req.body.max_places !== undefined) {
      const available = Number(value);
      const maxPlaces = Number(req.body.max_places);
      if (available > maxPlaces) {
        throw new Error(
          'Les places disponibles ne peuvent pas dépasser le nombre maximum de places.'
        );
      }
    }
    return true;
  }),

  body('status')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Le statut ne doit pas dépasser 50 caractères.'),

  body('end_date').custom((value, { req }) => {
    if (value && req.body.start_date) {
      const start = new Date(req.body.start_date);
      const end = new Date(value);

      if (end < start) {
        throw new Error(
          'La date de fin doit être postérieure à la date de début.'
        );
      }
    }
    return true;
  }),

  handleValidation,
];
