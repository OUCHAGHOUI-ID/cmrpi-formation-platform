const { body, validationResult } = require("express-validator");

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      errors: errors.array(),
    });
  }

  next();
};

exports.validateFormation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Le titre est obligatoire.")
    .isLength({ max: 150 })
    .withMessage("Le titre ne doit pas dépasser 150 caractères."),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("La description est obligatoire."),

  body("category_id")
    .isInt({ min: 1 })
    .withMessage("Catégorie invalide."),

  body("objectives")
    .optional()
    .trim(),

  body("duration")
    .isInt({ min: 1 })
    .withMessage("La durée doit être supérieure à 0."),

  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Le prix doit être positif."),

  body("level")
    .optional()
    .trim(),

  body("capacity")
    .optional()
    .isInt({ min: 1 })
    .withMessage("Capacité invalide."),

  body("image")
    .optional()
    .trim(),

  body("start_date")
    .isISO8601()
    .withMessage("Date de début invalide."),

  body("end_date")
    .isISO8601()
    .withMessage("Date de fin invalide."),

  body("end_date").custom((value, { req }) => {
    if (new Date(value) < new Date(req.body.start_date)) {
      throw new Error(
        "La date de fin doit être postérieure à la date de début."
      );
    }

    return true;
  }),

  body("status")
    .optional()
    .isIn(["Disponible", "Complète", "Annulée"])
    .withMessage("Statut invalide."),

  handleValidation,
];