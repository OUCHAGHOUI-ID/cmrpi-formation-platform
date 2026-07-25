const formationService = require('../services/formation.service');

exports.getAllFormations = async (req, res) => {
  try {
    const formations = await formationService.getAllFormations();
    res.status(200).json(formations);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.getFormationById = async (req, res) => {
  try {
    const formation = await formationService.getFormationById(req.params.id);
    if (!formation) {
      return res.status(404).json({ message: 'Formation introuvable.' });
    }
    res.status(200).json(formation);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.createFormation = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (req.file) {
      payload.image = `/uploads/${req.file.filename}`;
    }
    const formation = await formationService.createFormation(payload);
    res.status(201).json(formation);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.updateFormation = async (req, res) => {
  try {
    const payload = { ...req.body };
    if (req.file) {
      payload.image = `/uploads/${req.file.filename}`;
    }
    const formation = await formationService.updateFormation(req.params.id, payload);
    if (!formation) {
      return res.status(404).json({ message: 'Formation introuvable.' });
    }
    res.status(200).json(formation);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.deleteFormation = async (req, res) => {
  try {
    const deleted = await formationService.deleteFormation(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Formation introuvable.' });
    }
    res.status(200).json({ message: 'Formation supprimée.' });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};
