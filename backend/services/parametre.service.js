const parametreModel = require('../models/parametre.model');

exports.getAllParametres = async () => parametreModel.getAllParametres();

exports.getParametreById = async (parametreId) =>
  parametreModel.getParametreById(parametreId);

exports.createParametre = async (data) => parametreModel.createParametre(data);

exports.updateParametre = async (parametreId, data) => {
  const parametre = await parametreModel.getParametreById(parametreId);
  if (!parametre) {
    const error = new Error('Paramètre introuvable.');
    error.statusCode = 404;
    throw error;
  }
  return parametreModel.updateParametre(parametreId, data);
};

exports.deleteParametre = async (parametreId) => {
  const parametre = await parametreModel.getParametreById(parametreId);
  if (!parametre) {
    const error = new Error('Paramètre introuvable.');
    error.statusCode = 404;
    throw error;
  }
  return parametreModel.deleteParametre(parametreId);
};