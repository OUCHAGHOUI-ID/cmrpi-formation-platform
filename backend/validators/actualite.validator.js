// =====================================================
// VALIDATION ID
// =====================================================

exports.validateActualiteId = (req, res, next) => {
  const { id } = req.params;

  const actualiteId = Number(id);

  if (!Number.isInteger(actualiteId) || actualiteId <= 0) {
    return res.status(400).json({
      success: false,
      message: 'ID de l’actualité invalide.',
    });
  }

  req.actualiteId = actualiteId;

  next();
};

// =====================================================
// VALIDATION CRÉATION
// =====================================================

exports.validateCreateActualite = (req, res, next) => {
  const {
    title,
    description,
    content,
    image,
    published_at,
    status,
  } = req.body;

  const errors = [];

  // TITLE
  if (
    !title ||
    typeof title !== 'string' ||
    !title.trim()
  ) {
    errors.push('Le titre est obligatoire.');
  } else if (title.trim().length > 255) {
    errors.push(
      'Le titre ne doit pas dépasser 255 caractères.'
    );
  }

  // DESCRIPTION
  if (
    !description ||
    typeof description !== 'string' ||
    !description.trim()
  ) {
    errors.push('La description est obligatoire.');
  }

  // CONTENT
  if (
    !content ||
    typeof content !== 'string' ||
    !content.trim()
  ) {
    errors.push('Le contenu est obligatoire.');
  }

  // IMAGE
  if (
    image !== undefined &&
    image !== null &&
    typeof image !== 'string'
  ) {
    errors.push(
      'L’image doit être une chaîne de caractères.'
    );
  } else if (
    typeof image === 'string' &&
    image.length > 500
  ) {
    errors.push(
      'Le chemin de l’image ne doit pas dépasser 500 caractères.'
    );
  }

  // DATE
  if (published_at !== undefined && published_at !== null) {
    const date = new Date(published_at);

    if (Number.isNaN(date.getTime())) {
      errors.push(
        'La date de publication est invalide.'
      );
    }
  }

  // STATUS
  if (status !== undefined && status !== null) {
    const allowedStatuses = [
      'Brouillon',
      'Publié',
    ];

    if (!allowedStatuses.includes(status)) {
      errors.push(
        'Le statut doit être "Brouillon" ou "Publié".'
      );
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

// =====================================================
// VALIDATION MODIFICATION
// =====================================================

exports.validateUpdateActualite = (req, res, next) => {
  const {
    title,
    description,
    content,
    image,
    published_at,
    status,
  } = req.body;

  const errors = [];

  // TITLE
  if (
    title !== undefined &&
    (
      typeof title !== 'string' ||
      !title.trim()
    )
  ) {
    errors.push(
      'Le titre doit être une chaîne non vide.'
    );
  }

  if (
    typeof title === 'string' &&
    title.trim().length > 255
  ) {
    errors.push(
      'Le titre ne doit pas dépasser 255 caractères.'
    );
  }

  // DESCRIPTION
  if (
    description !== undefined &&
    (
      typeof description !== 'string' ||
      !description.trim()
    )
  ) {
    errors.push(
      'La description doit être une chaîne non vide.'
    );
  }

  // CONTENT
  if (
    content !== undefined &&
    (
      typeof content !== 'string' ||
      !content.trim()
    )
  ) {
    errors.push(
      'Le contenu doit être une chaîne non vide.'
    );
  }

  // IMAGE
  if (
    image !== undefined &&
    image !== null &&
    typeof image !== 'string'
  ) {
    errors.push(
      'L’image doit être une chaîne de caractères.'
    );
  }

  if (
    typeof image === 'string' &&
    image.length > 500
  ) {
    errors.push(
      'Le chemin de l’image ne doit pas dépasser 500 caractères.'
    );
  }

  // DATE
  if (
    published_at !== undefined &&
    published_at !== null
  ) {
    const date = new Date(published_at);

    if (Number.isNaN(date.getTime())) {
      errors.push(
        'La date de publication est invalide.'
      );
    }
  }

  // STATUS
  if (status !== undefined && status !== null) {
    const allowedStatuses = [
      'Brouillon',
      'Publié',
    ];

    if (!allowedStatuses.includes(status)) {
      errors.push(
        'Le statut doit être "Brouillon" ou "Publié".'
      );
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