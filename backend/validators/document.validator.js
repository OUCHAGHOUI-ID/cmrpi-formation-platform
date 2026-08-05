const { body, validationResult } = require('express-validator');


// =====================================================
// GESTION DES ERREURS
// =====================================================

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      errors: errors.array(),
    });
  }

  next();
};


// =====================================================
// EXTRAIRE FORMATION ID
// =====================================================

const extractFormationId = (data = {}) => {

  const candidates = [
    data.formation_id,
    data.formationId,
  ];


  for (const candidate of candidates) {

    if (
      candidate === undefined ||
      candidate === null ||
      candidate === ''
    ) {
      continue;
    }


    // Nombre

    if (typeof candidate === 'number') {

      return Number.isInteger(candidate) &&
        candidate > 0
        ? candidate
        : null;
    }


    // String

    if (typeof candidate === 'string') {

      const trimmed =
        candidate.trim();

      if (!trimmed) {
        continue;
      }


      const parsedValue =
        Number(trimmed);


      if (
        Number.isInteger(parsedValue) &&
        parsedValue > 0
      ) {

        return parsedValue;
      }
    }
  }


  return null;
};


exports.extractFormationId =
  extractFormationId;


// =====================================================
// VALIDATION DOCUMENT
// =====================================================

exports.validateDocument = [

  // ---------------------------------------------------
  // FORMATION / INSCRIPTION
  // ---------------------------------------------------

  body()
    .custom((value, { req }) => {
      const formationId = extractFormationId(req.body);
      const registrationId =
        req.body.registration_id ||
        req.body.registrationId;

      if (
        registrationId === undefined ||
        registrationId === null ||
        registrationId === ''
      ) {
        if (formationId === null) {
          throw new Error('Formation invalide.');
        }

        return true;
      }

      const parsedRegistrationId = Number(registrationId);

      if (
        !Number.isInteger(parsedRegistrationId) ||
        parsedRegistrationId <= 0
      ) {
        throw new Error('Inscription invalide.');
      }

      return true;
    }),


  // ---------------------------------------------------
  // TITRE
  // ---------------------------------------------------

  body('title')
    .trim()
    .notEmpty()
    .withMessage(
      'Nom du document requis.'
    )
    .isLength({
      max: 255,
    })
    .withMessage(
      'Le nom du document est trop long.'
    ),


  // ---------------------------------------------------
  // DESCRIPTION
  // ---------------------------------------------------

  body('description')
    .optional({
      nullable: true,
      checkFalsy: true,
    })
    .isString()
    .isLength({
      max: 2000,
    })
    .withMessage(
      'La description est trop longue.'
    ),


  // ---------------------------------------------------
  // ERREURS
  // ---------------------------------------------------

  handleValidation,

];