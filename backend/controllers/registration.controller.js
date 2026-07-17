const registrationService = require('../services/registration.service');

exports.getAllRegistrations = async (req, res) => {
  try {
    const registrations = await registrationService.getAllRegistrations();
    res.status(200).json(registrations);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.getMyRegistrations = async (req, res) => {
  try {
    const registrations = await registrationService.getRegistrationsByUser(req.user.user_id);
    res.status(200).json(registrations);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.createRegistration = async (req, res) => {
  try {
    const registration = await registrationService.createRegistration(req.body, req.user.user_id);
    res.status(201).json(registration);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.updateRegistrationStatus = async (req, res) => {
  try {
    const registration = await registrationService.updateRegistrationStatus(
      req.params.id,
      req.body.status
    );

    res.status(200).json(registration);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.cancelRegistration = async (req, res) => {
  try {
    const deleted = await registrationService.cancelRegistration(
      req.params.id,
      req.user.user_id,
      req.user.role_name === 'Administrateur'
    );

    if (!deleted) {
      return res.status(404).json({ message: 'Inscription introuvable.' });
    }

    res.status(200).json({ message: 'Inscription annulée.' });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};
