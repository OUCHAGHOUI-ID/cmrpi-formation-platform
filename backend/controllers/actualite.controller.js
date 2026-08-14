const actualiteService = require('../services/actualite.service');

// =====================================================
// GET /api/actualites
// =====================================================

exports.getAllActualites = async (req, res) => {
  try {
    const actualites =
      await actualiteService.getAllActualites();

    return res.status(200).json({
      success: true,
      data: actualites,
    });
  } catch (error) {
    console.error(
      'Erreur GET actualites :',
      error
    );

    return res.status(
      error.statusCode || 500
    ).json({
      success: false,
      message:
        error.message ||
        'Erreur serveur.',
    });
  }
};

// =====================================================
// GET /api/actualites/:id
// =====================================================

exports.getActualiteById = async (req, res) => {
  try {
    const actualite =
      await actualiteService.getActualiteById(
        req.actualiteId
      );

    return res.status(200).json({
      success: true,
      data: actualite,
    });
  } catch (error) {
    console.error(
      'Erreur GET actualite par ID :',
      error
    );

    return res.status(
      error.statusCode || 500
    ).json({
      success: false,
      message:
        error.message ||
        'Erreur serveur.',
    });
  }
};

// =====================================================
// POST /api/actualites
// =====================================================

exports.createActualite = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (req.file) {
      payload.image = `/uploads/${req.file.filename}`;
    }

    const actualite = await actualiteService.createActualite(payload);

    return res.status(201).json({
      success: true,
      message:
        'Actualité créée avec succès.',
      data: actualite,
    });
  } catch (error) {
    console.error(
      'Erreur création actualité :',
      error
    );

    return res.status(
      error.statusCode || 500
    ).json({
      success: false,
      message:
        error.message ||
        'Erreur serveur.',
    });
  }
};

// =====================================================
// PUT /api/actualites/:id
// =====================================================

exports.updateActualite = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (req.file) {
      payload.image = `/uploads/${req.file.filename}`;
    }

    const actualite = await actualiteService.updateActualite(req.actualiteId, payload);

    return res.status(200).json({
      success: true,
      message:
        'Actualité modifiée avec succès.',
      data: actualite,
    });
  } catch (error) {
    console.error(
      'Erreur modification actualité :',
      error
    );

    return res.status(
      error.statusCode || 500
    ).json({
      success: false,
      message:
        error.message ||
        'Erreur serveur.',
    });
  }
};

// =====================================================
// DELETE /api/actualites/:id
// =====================================================

exports.deleteActualite = async (req, res) => {
  try {
    const actualite =
      await actualiteService.deleteActualite(
        req.actualiteId
      );

    return res.status(200).json({
      success: true,
      message:
        'Actualité supprimée avec succès.',
      data: actualite,
    });
  } catch (error) {
    console.error(
      'Erreur suppression actualité :',
      error
    );

    return res.status(
      error.statusCode || 500
    ).json({
      success: false,
      message:
        error.message ||
        'Erreur serveur.',
    });
  }
};