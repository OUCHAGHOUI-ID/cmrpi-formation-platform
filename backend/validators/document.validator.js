const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const extractRegistrationId = (data = {}) => {
  const candidates = [
    data.registration_id,
    data.registrationId,
    data.registration?.registration_id,
    data.registration?.registrationId,
  ];

  for (const candidate of candidates) {
    if (candidate === undefined || candidate === null || candidate === '') {
      continue;
    }

    if (typeof candidate === 'number') {
      return Number.isInteger(candidate) && candidate > 0 ? candidate : null;
    }

    if (typeof candidate === 'string') {
      const trimmed = candidate.trim();
      if (!trimmed) {
        continue;
      }
      const parsedValue = Number(trimmed);
      if (Number.isInteger(parsedValue) && parsedValue > 0) {
        return parsedValue;
      }
    }
  }

  return null;
};

exports.extractRegistrationId = extractRegistrationId;

exports.validateDocument = [
  body('registration_id')
    .custom((value, { req }) => {
      const registrationId = extractRegistrationId(req.body);
      if (registrationId === null) {
        throw new Error('Inscription invalide.');
      }
      return true;
    }),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Nom du document requis.')
    .isLength({ max: 255 })
    .withMessage('Le nom du document est trop long.'),
  body('description')
    .optional({ nullable: true, checkFalsy: true })
    .isString()
    .isLength({ max: 2000 })
    .withMessage('La description est trop longue.'),
  handleValidation,
];
