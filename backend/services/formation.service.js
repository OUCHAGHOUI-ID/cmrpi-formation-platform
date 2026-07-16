const formationModel = require("../models/formation.model");

exports.getAllFormations = async () => {
  return await formationModel.getAllFormations();
};

exports.getFormationById = async (formationId) => {
  return await formationModel.getFormationById(formationId);
};

exports.createFormation = async (data) => {
  const existing = await formationModel.findByTitle(data.title);

  if (existing) {
    const error = new Error("Cette formation existe déjà.");
    error.statusCode = 409;
    throw error;
  }

  return await formationModel.createFormation(data);
};

exports.updateFormation = async (formationId, data) => {
  const formation = await formationModel.getFormationById(formationId);

  if (!formation) {
    const error = new Error("Formation introuvable.");
    error.statusCode = 404;
    throw error;
  }

  const existing = await formationModel.findByTitle(data.title);

  if (existing && existing.formation_id !== Number(formationId)) {
    const error = new Error("Une formation porte déjà ce titre.");
    error.statusCode = 409;
    throw error;
  }

  return await formationModel.updateFormation(formationId, data);
};

exports.deleteFormation = async (formationId) => {
  const formation = await formationModel.getFormationById(formationId);

  if (!formation) {
    const error = new Error("Formation introuvable.");
    error.statusCode = 404;
    throw error;
  }

  return await formationModel.deleteFormation(formationId);
};
