const temoignageModel = require('../models/temoignage.model');

// =====================================================
// GET TOUS LES TÉMOIGNAGES
// =====================================================

exports.getAllTemoignages = async () => {
  return await temoignageModel.getAllTemoignages();
};

// =====================================================
// GET UN TÉMOIGNAGE
// =====================================================

exports.getTemoignageById = async (temoignageId) => {
  const temoignage = await temoignageModel.getTemoignageById(temoignageId);

  if (!temoignage) {
    const error = new Error('Témoignage introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return temoignage;
};

// =====================================================
// CRÉER UN TÉMOIGNAGE
// =====================================================

exports.createTemoignage = async (data) => {
  return await temoignageModel.createTemoignage(data);
};

// =====================================================
// GET TÉMOIGNAGES PUBLIÉS
// =====================================================

exports.getPublishedTemoignages = async () => {
  return await temoignageModel.getPublishedTemoignages();
};

// =====================================================
// MODIFIER UN TÉMOIGNAGE
// =====================================================

exports.updateTemoignage = async (temoignageId, data) => {
  const existing = await temoignageModel.getTemoignageById(temoignageId);

  if (!existing) {
    const error = new Error('Témoignage introuvable.');
    error.statusCode = 404;
    throw error;
  }

  const updatedData = {
    message: data.message !== undefined ? data.message : existing.message,
    rating: data.rating !== undefined ? data.rating : existing.rating,
    image: data.image !== undefined ? data.image : existing.image,
    status: data.status !== undefined ? data.status : existing.status,
  };

  return await temoignageModel.updateTemoignage(temoignageId, updatedData);
};

// =====================================================
// SUPPRIMER UN TÉMOIGNAGE
// =====================================================

exports.deleteTemoignage = async (temoignageId) => {
  const existing = await temoignageModel.getTemoignageById(temoignageId);

  if (!existing) {
    const error = new Error('Témoignage introuvable.');
    error.statusCode = 404;
    throw error;
  }

  await temoignageModel.deleteTemoignage(temoignageId);

  return existing;
};

// =====================================================
// GET TÉMOIGNAGES PAR USER ID
// =====================================================

exports.getTemoignagesByUserId = async (userId) => {
  return await temoignageModel.getTemoignagesByUserId(userId);
};
