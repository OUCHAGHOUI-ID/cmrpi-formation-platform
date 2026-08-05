const formationModel = require("../models/formation.model");
const notificationService = require('./notification.service');
const userModel = require('../models/user.model');

exports.getAllFormations = async () => {
  return await formationModel.getAllFormations();
};

exports.getFormationById = async (formationId) => {
  return await formationModel.getFormationById(formationId);
};

// createFormation implemented below with notifications

exports.createFormation = async (data) => {
  const existing = await formationModel.findByTitle(data.title);

  if (existing) {
    const error = new Error("Cette formation existe déjà.");
    error.statusCode = 409;
    throw error;
  }

  const created = await formationModel.createFormation(data);

  (async () => {
    try {
      await notificationService.notifyFormationCreated({
        formationTitle: created.title,
      });
    } catch (err) {
      console.error('❌ Erreur notifications création formation :', err);
    }
  })();

  return created;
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

  const updated = await formationModel.updateFormation(formationId, data);

  (async () => {
    try {
      await notificationService.notifyAdmins(
        'Formation mise à jour',
        `La formation ${updated.title} a été mise à jour.`
      );
    } catch (err) {
      console.error('❌ Erreur notifications mise à jour formation :', err);
    }
  })();

  return updated;
};

exports.deleteFormation = async (formationId) => {
  const formation = await formationModel.getFormationById(formationId);

  if (!formation) {
    const error = new Error("Formation introuvable.");
    error.statusCode = 404;
    throw error;
  }

  const deleted = await formationModel.deleteFormation(formationId);

  if (deleted) {
    (async () => {
      try {
        await notificationService.notifyAdmins(
          'Formation supprimée',
          `La formation ${formation.title} a été supprimée.`
        );
      } catch (err) {
        console.error('❌ Erreur notifications suppression formation :', err);
      }
    })();
  }

  return deleted;
};
