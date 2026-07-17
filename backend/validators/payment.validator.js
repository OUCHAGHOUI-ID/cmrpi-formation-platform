const { body, validationResult } = require('express-validator');

const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.validatePayment = [
  body('registration_id')
    .isInt({ min: 1 })
    .withMessage('Inscription invalide.'),
  body('amount')
    .isFloat({ gt: 0 })
    .withMessage('Montant invalide.'),
  body('payment_method')
    .trim()
    .notEmpty()
    .withMessage('Méthode de paiement requise.')
    .isIn(['Carte bancaire', 'Espèces', 'Virement', 'PayPal'])
    .withMessage('Méthode de paiement invalide.'),
  body('transaction_reference')
    .optional()
    .trim()
    .isLength({ max: 150 })
    .withMessage('Référence de transaction trop longue.'),
  body('status')
    .optional()
    .isIn(['En attente', 'Payé', 'Échoué', 'Remboursé'])
    .withMessage('Statut invalide.'),
  handleValidation,
];

exports.validatePaymentStatus = [
  body('status')
    .trim()
    .isIn(['En attente', 'Payé', 'Échoué', 'Remboursé'])
    .withMessage('Statut invalide.'),
  handleValidation,
];
