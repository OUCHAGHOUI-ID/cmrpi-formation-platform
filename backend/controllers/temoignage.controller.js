const temoignageService = require('../services/temoignage.service');

// =====================================================
// GET /api/temoignages
// =====================================================

exports.getAllTemoignages = async (req, res) => {
  try {
    const temoignages = await temoignageService.getAllTemoignages();

    return res.status(200).json({
      success: true,
      data: temoignages,
    });
  } catch (error) {
    console.error('Erreur GET temoignages :', error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Erreur serveur.',
    });
  }
};

// =====================================================
// GET /api/temoignages/:id
// =====================================================

exports.getTemoignageById = async (req, res) => {
  try {
    const temoignage = await temoignageService.getTemoignageById(req.temoignageId);

    return res.status(200).json({
      success: true,
      data: temoignage,
    });
  } catch (error) {
    console.error('Erreur GET temoignage par ID :', error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Erreur serveur.',
    });
  }
};

// =====================================================
// POST /api/temoignages
// =====================================================

exports.createTemoignage = async (req, res) => {
  try {
    const payload = { ...req.body };

    // Override user_id from token and enforce initial status
    payload.user_id = req.user.user_id;
    payload.status = 'En attente';

    if (req.file) {
      payload.image = `/uploads/${req.file.filename}`;
    }

    const temoignage = await temoignageService.createTemoignage(payload);

    return res.status(201).json({
      success: true,
      message: 'Témoignage créé avec succès.',
      data: temoignage,
    });
  } catch (error) {
    console.error('Erreur création temoignage :', error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Erreur serveur.',
    });
  }
};

// =====================================================
// PUT /api/temoignages/:id
// =====================================================

exports.updateTemoignage = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (req.file) {
      payload.image = `/uploads/${req.file.filename}`;
    }

    const temoignage = await temoignageService.updateTemoignage(req.temoignageId, payload);

    return res.status(200).json({
      success: true,
      message: 'Témoignage modifié avec succès.',
      data: temoignage,
    });
  } catch (error) {
    console.error('Erreur modification temoignage :', error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Erreur serveur.',
    });
  }
};

// =====================================================
// DELETE /api/temoignages/:id
// =====================================================

exports.deleteTemoignage = async (req, res) => {
  try {
    const temoignage = await temoignageService.deleteTemoignage(req.temoignageId);

    return res.status(200).json({
      success: true,
      message: 'Témoignage supprimé avec succès.',
      data: temoignage,
    });
  } catch (error) {
    console.error('Erreur suppression temoignage :', error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Erreur serveur.',
    });
  }
};

// =====================================================
// GET /api/temoignages/publies
// =====================================================

exports.getPublishedTemoignages = async (req, res) => {
  try {
    const temoignages = await temoignageService.getPublishedTemoignages();

    return res.status(200).json({
      success: true,
      data: temoignages,
    });
  } catch (error) {
    console.error('Erreur GET temoignages publiés :', error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Erreur serveur.',
    });
  }
};

// =====================================================
// GET /api/temoignages/me
// =====================================================

exports.getMyTemoignages = async (req, res) => {
  try {
    const userId = req.user && req.user.user_id;
    const temoignages = await temoignageService.getTemoignagesByUserId(userId);

    return res.status(200).json({
      success: true,
      data: temoignages,
    });
  } catch (error) {
    console.error('Erreur GET mes temoignages :', error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Erreur serveur.',
    });
  }
};
