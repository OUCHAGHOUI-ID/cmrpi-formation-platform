// =====================================================
// VALIDATION ID
// =====================================================

exports.validateTemoignageId = (req, res, next) => {
  const { id } = req.params;

  const temoignageId = Number(id);

  if (!Number.isInteger(temoignageId) || temoignageId <= 0) {
    return res.status(400).json({
      success: false,
      message: "ID du témoignage invalide.",
    });
  }

  req.temoignageId = temoignageId;

  next();
};

// =====================================================
// VALIDATION CRÉATION
// =====================================================

exports.validateCreateTemoignage = (req, res, next) => {
  const { user_id, message, rating, image, status } = req.body;

  const errors = [];

  // Forbid client to set user_id or status when creating (only admins may later change status)
  if (user_id !== undefined) {
    errors.push("L'utilisateur ne peut pas définir 'user_id'.");
  }

  if (status !== undefined) {
    errors.push("L'utilisateur ne peut pas définir le 'status'.");
  }

  // MESSAGE
  if (!message || typeof message !== 'string' || !message.trim()) {
    errors.push("Le message est obligatoire.");
  }

  // RATING
  const ratingNum = Number(rating);
  if (rating === undefined || rating === null || Number.isNaN(ratingNum)) {
    errors.push('La note est obligatoire.');
  } else if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    errors.push('La note doit être un entier entre 1 et 5.');
  }

  // IMAGE
  if (image !== undefined && image !== null && typeof image !== 'string') {
    errors.push("L’image doit être une chaîne de caractères.");
  } else if (typeof image === 'string' && image.length > 500) {
    errors.push("Le chemin de l’image ne doit pas dépasser 500 caractères.");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Erreur de validation.',
      errors,
    });
  }

  next();
};

// =====================================================
// VALIDATION MODIFICATION
// =====================================================

exports.validateUpdateTemoignage = (req, res, next) => {
  const { message, rating, image, status } = req.body;

  const errors = [];

  if (message !== undefined && (typeof message !== 'string' || !message.trim())) {
    errors.push('Le message doit être une chaîne non vide.');
  }

  if (rating !== undefined) {
    const ratingNum = Number(rating);
    if (Number.isNaN(ratingNum) || !Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
      errors.push('La note doit être un entier entre 1 et 5.');
    }
  }

  if (image !== undefined && image !== null && typeof image !== 'string') {
    errors.push("L’image doit être une chaîne de caractères.");
  }

  if (typeof image === 'string' && image.length > 500) {
    errors.push("Le chemin de l’image ne doit pas dépasser 500 caractères.");
  }

  if (status !== undefined && status !== null) {
    const allowed = ['En attente', 'Publié', 'Refusé'];
    if (!allowed.includes(status)) {
      errors.push('Le statut doit être "En attente", "Publié" ou "Refusé".');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Erreur de validation.',
      errors,
    });
  }

  next();
};
