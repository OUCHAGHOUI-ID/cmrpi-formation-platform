const actualiteModel = require('../models/actualite.model');

// =====================================================
// GET TOUTES LES ACTUALITÉS
// =====================================================

exports.getAllActualites = async () => {
  return await actualiteModel.getAllActualites();
};

// =====================================================
// GET UNE ACTUALITÉ
// =====================================================

exports.getActualiteById = async (actualiteId) => {
  const actualite =
    await actualiteModel.getActualiteById(
      actualiteId
    );

  if (!actualite) {
    const error = new Error(
      'Actualité introuvable.'
    );

    error.statusCode = 404;

    throw error;
  }

  return actualite;
};

// =====================================================
// CRÉER UNE ACTUALITÉ
// =====================================================

exports.createActualite = async (data) => {
  return await actualiteModel.createActualite(data);
};

// =====================================================
// MODIFIER UNE ACTUALITÉ
// =====================================================

exports.updateActualite = async (
  actualiteId,
  data
) => {
  const existing =
    await actualiteModel.getActualiteById(
      actualiteId
    );

  if (!existing) {
    const error = new Error(
      'Actualité introuvable.'
    );

    error.statusCode = 404;

    throw error;
  }

  // On conserve les anciennes valeurs
  // si elles ne sont pas envoyées.

  const updatedData = {
    title:
      data.title !== undefined
        ? data.title
        : existing.title,

    description:
      data.description !== undefined
        ? data.description
        : existing.description,

    content:
      data.content !== undefined
        ? data.content
        : existing.content,

    image:
      data.image !== undefined
        ? data.image
        : existing.image,

    published_at:
      data.published_at !== undefined
        ? data.published_at
        : existing.published_at,

    status:
      data.status !== undefined
        ? data.status
        : existing.status,
  };

  return await actualiteModel.updateActualite(
    actualiteId,
    updatedData
  );
};

// =====================================================
// SUPPRIMER UNE ACTUALITÉ
// =====================================================

exports.deleteActualite = async (actualiteId) => {
  const existing =
    await actualiteModel.getActualiteById(
      actualiteId
    );

  if (!existing) {
    const error = new Error(
      'Actualité introuvable.'
    );

    error.statusCode = 404;

    throw error;
  }

  await actualiteModel.deleteActualite(
    actualiteId
  );

  return existing;
};