const registrationModel = require('../models/registration.model');
const sessionModel = require('../models/session.model');

exports.getAllRegistrations = async () => {
  return await registrationModel.getAllRegistrations();
};

exports.getRegistrationsByUser = async (userId) => {
  return await registrationModel.getRegistrationsByUser(userId);
};

exports.createRegistration = async (data, userId) => {
  const session = await sessionModel.getSessionById(data.session_id);
  if (!session) {
    const error = new Error('Session introuvable.');
    error.statusCode = 404;
    throw error;
  }

  if (session.available_places <= 0) {
    const error = new Error('Plus de places disponibles pour cette session.');
    error.statusCode = 400;
    throw error;
  }

  const existing = await registrationModel.findBySessionAndUser(data.session_id, userId);
  if (existing) {
    const error = new Error('Vous êtes déjà inscrit à cette session.');
    error.statusCode = 409;
    throw error;
  }

  const registration = await registrationModel.createRegistration({
    user_id: userId,
    session_id: data.session_id,
    status: data.status,
  });

  await sessionModel.decrementAvailablePlaces(data.session_id);

  return registration;
};

exports.updateRegistrationStatus = async (registrationId, status) => {
  const registration = await registrationModel.getById(registrationId);

  if (!registration) {
    const error = new Error('Inscription introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await registrationModel.updateStatus(registrationId, status);
};

exports.cancelRegistration = async (registrationId, userId, isAdmin = false) => {
  const registration = await registrationModel.getById(registrationId);
  if (!registration) {
    const error = new Error('Inscription introuvable.');
    error.statusCode = 404;
    throw error;
  }

  if (!isAdmin && registration.user_id !== userId) {
    const error = new Error('Action non autorisée.');
    error.statusCode = 403;
    throw error;
  }

  const deleted = await registrationModel.deleteRegistration(registrationId);
  if (deleted) {
    await sessionModel.incrementAvailablePlaces(registration.session_id);
  }

  return deleted;
};
