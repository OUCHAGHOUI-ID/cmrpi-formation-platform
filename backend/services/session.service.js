const sessionModel = require('../models/session.model');
const formationModel = require('../models/formation.model');
const registrationModel = require('../models/registration.model');
const notificationService = require('./notification.service');

exports.getAllSessions = async () => {
  return await sessionModel.getAllSessions();
};

exports.getSessionById = async (sessionId) => {
  return await sessionModel.getSessionById(sessionId);
};

exports.createSession = async (data) => {
  const formation = await formationModel.getFormationById(data.formation_id);
  if (!formation) {
    const error = new Error('Formation introuvable.');
    error.statusCode = 404;
    throw error;
  }

  const existing = await sessionModel.findByName(data.session_name);
  if (existing) {
    const error = new Error('Cette session existe déjà.');
    error.statusCode = 409;
    throw error;
  }

  const created = await sessionModel.createSession(data);

  /* Notifications: notifier les apprenants inscrits à la formation */
  (async () => {
    try {
      const regs = await registrationModel.getRegistrationsByFormationId(data.formation_id);
      const userIds = Array.from(new Set((regs || []).map(r => r.user_id).filter(Boolean)));
      const formation = await formationModel.getFormationById(data.formation_id);
      const formationTitle = formation?.title || 'la formation';

      if (userIds.length > 0) {
        await notificationService.notifySessionCreated({
          userIds,
          formationTitle,
          sessionName: data.session_name,
        });
      }
    } catch (err) {
      console.error('❌ Erreur notifications création session :', err);
    }
  })();

  return created;
};

exports.updateSession = async (sessionId, data) => {
  const session = await sessionModel.getSessionById(sessionId);
  if (!session) {
    const error = new Error('Session introuvable.');
    error.statusCode = 404;
    throw error;
  }

  const existing = await sessionModel.findByName(data.session_name);
  if (existing && existing.session_id !== Number(sessionId)) {
    const error = new Error('Une session porte déjà ce nom.');
    error.statusCode = 409;
    throw error;
  }

  const updated = await sessionModel.updateSession(sessionId, data);

  /* Notifications: sessions modifiées -> notifier inscrits à la session */
  (async () => {
    try {
      const regs = await registrationModel.getRegistrationsBySessionId(sessionId);
      const userIds = Array.from(new Set((regs || []).map(r => r.user_id).filter(Boolean)));
      const formationTitle = session?.formation_title || 'la formation';
      const sessionName = data.session_name || session?.session_name;

      if (userIds.length > 0) {
        await notificationService.notifySessionUpdated({
          userIds,
          formationTitle,
          sessionName,
        });
      }
    } catch (err) {
      console.error('❌ Erreur notifications mise à jour session :', err);
    }
  })();

  return updated;
};

exports.deleteSession = async (sessionId) => {
  const session = await sessionModel.getSessionById(sessionId);
  if (!session) {
    const error = new Error('Session introuvable.');
    error.statusCode = 404;
    throw error;
  }

  const deleted = await sessionModel.deleteSession(sessionId);

  if (deleted) {
    (async () => {
      try {
        const regs = await registrationModel.getRegistrationsBySessionId(sessionId);
        const userIds = Array.from(new Set((regs || []).map(r => r.user_id).filter(Boolean)));
        const formationTitle = session?.formation_title || 'la formation';

        if (userIds.length > 0) {
          await notificationService.notifySessionCancelled({
            userIds,
            formationTitle,
            sessionName: session?.session_name,
          });
        }
      } catch (err) {
        console.error('❌ Erreur notifications suppression session :', err);
      }
    })();
  }

  return deleted;
};
