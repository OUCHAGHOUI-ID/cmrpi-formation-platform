const sessionModel = require('../models/session.model');
const formationModel = require('../models/formation.model');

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

  return await sessionModel.createSession(data);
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

  return await sessionModel.updateSession(sessionId, data);
};

exports.deleteSession = async (sessionId) => {
  const session = await sessionModel.getSessionById(sessionId);
  if (!session) {
    const error = new Error('Session introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await sessionModel.deleteSession(sessionId);
};
