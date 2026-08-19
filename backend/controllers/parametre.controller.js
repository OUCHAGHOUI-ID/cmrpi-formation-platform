const parametreService = require('../services/parametre.service');

exports.getAllParametres = async (req, res) => {
  try {
    res.status(200).json(await parametreService.getAllParametres());
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.getParametreById = async (req, res) => {
  try {
    const parametre = await parametreService.getParametreById(req.params.id);
    if (!parametre) {
      return res.status(404).json({ message: 'Paramètre introuvable.' });
    }
    res.status(200).json(parametre);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.createParametre = async (req, res) => {
  try {
    res.status(201).json(await parametreService.createParametre(req.body));
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.updateParametre = async (req, res) => {
  try {
    res.status(200).json(
      await parametreService.updateParametre(req.params.id, req.body)
    );
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.deleteParametre = async (req, res) => {
  try {
    await parametreService.deleteParametre(req.params.id);
    res.status(200).json({ message: 'Paramètre supprimé.' });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};