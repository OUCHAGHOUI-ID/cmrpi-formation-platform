const sessionService = require('../services/session.service');

exports.getAllSessions = async (req, res) => {
  try {
    const sessions = await sessionService.getAllSessions();
    res.status(200).json(sessions);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.getSessionById = async (req, res) => {
  try {
    const session = await sessionService.getSessionById(req.params.id);
    if (!session) {
      return res.status(404).json({ message: 'Session introuvable.' });
    }
    res.status(200).json(session);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.createSession = async (req, res) => {
  try {
    const session = await sessionService.createSession(req.body);
    res.status(201).json(session);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.updateSession = async (req, res) => {
  try {
    const session = await sessionService.updateSession(req.params.id, req.body);
    if (!session) {
      return res.status(404).json({ message: 'Session introuvable.' });
    }
    res.status(200).json(session);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.deleteSession = async (req, res) => {
  try {
    const deleted = await sessionService.deleteSession(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Session introuvable.' });
    }
    res.status(200).json({ message: 'Session supprimée.' });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};
