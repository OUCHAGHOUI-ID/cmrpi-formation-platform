const userPreferencesModel = require('../models/user-preferences.model');

exports.getPreferencesByUserId = async (userId) => {
  return userPreferencesModel.getOrCreateByUserId(userId);
};

exports.updatePreferencesByUserId = async (userId, preferences) => {
  return userPreferencesModel.updateByUserId(userId, preferences);
};