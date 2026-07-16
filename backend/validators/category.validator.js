const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.validateCategory = [
  body('category_name')
        .trim()
        .notEmpty()
        .withMessage('Le nom de la catégorie est requis.')
        .isLength({ max: 150 })
        .withMessage('Le nom ne doit pas dépasser 150 caractères.'),
  body('description')
        .optional()
        .trim(),
  handleValidation,
];
