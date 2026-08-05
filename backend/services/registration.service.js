const registrationModel = require('../models/registration.model');
const sessionModel = require('../models/session.model');
const userModel = require('../models/user.model');
const notificationService = require('./notification.service');

const isSessionOpen = (status) => {
  const normalized = (status || '').toString().toLowerCase();
  return normalized.includes('ouverte') || normalized.includes('open');
};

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

  if (data.formation_id && String(session.formation_id) !== String(data.formation_id)) {
    const error = new Error('Cette session ne correspond pas à la formation sélectionnée.');
    error.statusCode = 400;
    throw error;
  }

  if (!isSessionOpen(session.status)) {
    const error = new Error('Cette session n’est plus disponible.');
    error.statusCode = 400;
    throw error;
  }

  if (session.available_places <= 0) {
    const error = new Error('Cette session est complète.');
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

  /* Notifications: apprenant + admins */
  (async () => {
    try {
      const regDetails = await registrationModel.getByIdWithDetails(
        registration.registration_id
      );

      const learnerName = `${regDetails?.first_name || ''} ${regDetails?.last_name || ''}`.trim() || 'Apprenant';
      const formationTitle = regDetails?.formation_title || 'la formation';

      await notificationService.notifyRegistrationCreated({
        userId: Number(registration.user_id),
        learnerName,
        formationTitle,
      });
    } catch (err) {
      console.error('❌ Erreur notifications inscription :', err);
    }
  })();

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
