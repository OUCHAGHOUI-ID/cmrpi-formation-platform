const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const optionalUrl = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .trim()
    .isURL()
    .withMessage(`Le champ ${field} doit être une URL valide.`)
    .isLength({ max: 255 })
    .withMessage(`Le champ ${field} ne doit pas dépasser 255 caractères.`);

exports.validateParametre = [
  body('nom_organisation')
    .trim()
    .notEmpty()
    .withMessage("Le nom de l'organisation est requis.")
    .isLength({ max: 255 })
    .withMessage("Le nom de l'organisation ne doit pas dépasser 255 caractères."),
  optionalUrl('site_web'),
  body('email_contact')
    .optional({ values: 'falsy' })
    .trim()
    .isEmail()
    .withMessage("L'email de contact doit être valide.")
    .isLength({ max: 255 })
    .withMessage("L'email ne doit pas dépasser 255 caractères."),
  body('telephone').optional({ values: 'falsy' }).trim().isLength({ max: 50 }),
  body('adresse').optional({ values: 'falsy' }).trim(),
  optionalUrl('facebook'),
  optionalUrl('linkedin'),
  optionalUrl('twitter'),
  optionalUrl('youtube'),
  handleValidation,
];