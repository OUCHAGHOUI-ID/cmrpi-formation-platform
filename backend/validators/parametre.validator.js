const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const normalizeIban = (value) => {
  if (value == null || value === '') return '';
  return String(value).replace(/\s+/g, '').toUpperCase();
};

const isValidIban = (value) => {
  const normalized = normalizeIban(value);

  if (!normalized) return true;
  if (!/^[A-Z0-9]+$/.test(normalized)) return false;
  if (normalized.length !== 28) return false;
  if (!normalized.startsWith('MA')) return false;

  const rearranged = normalized.slice(4) + normalized.slice(0, 4);
  const converted = rearranged
    .split('')
    .map((char) => {
      const code = char.charCodeAt(0);
      if (code >= 48 && code <= 57) return char;
      return String(code - 55);
    })
    .join('');

  let remainder = 0n;
  for (const digit of converted) {
    remainder = (remainder * 10n + BigInt(digit)) % 97n;
  }

  return remainder === 1n;
};

const optionalUrl = (field) =>
  body(field)
    .optional({ values: 'falsy' })
    .trim()
    .isURL()
    .withMessage(`Le champ ${field} doit être une URL valide.`)
    .isLength({ max: 255 })
    .withMessage(`Le champ ${field} ne doit pas dépasser 255 caractères.`);

exports.normalizeIban = normalizeIban;
exports.isValidIban = isValidIban;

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
  body('bank_name')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 255 })
    .withMessage('Le nom de la banque ne doit pas dépasser 255 caractères.'),
  body('bank_account_holder')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 255 })
    .withMessage('Le titulaire du compte ne doit pas dépasser 255 caractères.'),
  body('rib')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^[A-Za-z0-9\s-]{5,50}$/)
    .withMessage('Le RIB contient des caractères non valides.'),
  body('iban')
    .optional({ values: 'falsy' })
    .customSanitizer((value) => normalizeIban(value))
    .custom((value) => {
      if (!value || value === '') return true;

      if (process.env.NODE_ENV !== 'production') {
        const preview = {
          hasMaPrefix: String(value).startsWith('MA'),
          length: String(value).length,
          hasSpaces: String(value).includes(' '),
          characters: /^[A-Z0-9]+$/.test(String(value)) ? 'alphanumeric' : 'invalid',
        };
        console.debug('[PARAMETRES IBAN]', preview);
      }

      if (!isValidIban(value)) {
        throw new Error("L’IBAN renseigné est invalide. Vérifiez le pays, la longueur et les chiffres de contrôle.");
      }

      return true;
    })
    .isLength({ max: 255 })
    .withMessage('L’IBAN ne doit pas dépasser 255 caractères.'),
  body('bic_swift')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/i)
    .withMessage('Le BIC / SWIFT doit contenir un format valide.'),
  handleValidation,
];