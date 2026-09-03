const userPreferencesService = require('../services/user-preferences.service');

exports.getMyPreferences = async (req, res) => {
  try {
    const preferences = await userPreferencesService.getPreferencesByUserId(
      req.user.user_id
    );

    if (!preferences) {
      return res.status(500).json({
        message: 'Préférences utilisateur introuvables.',
      });
    }

    res.status(200).json(preferences);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateMyPreferences = async (req, res) => {
  try {
    const preferences = await userPreferencesService.updatePreferencesByUserId(
      req.user.user_id,
      req.body
    );

    if (!preferences) {
      return res.status(500).json({
        message: 'Préférences utilisateur introuvables.',
      });
    }

    res.status(200).json(preferences);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};