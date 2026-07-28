const bcrypt = require('bcrypt');
const profileModel = require('../models/profile.model');

exports.getProfileByUserId = async (userId) => {
  return await profileModel.getProfileByUserId(userId);
};

exports.updateProfile = async (userId, data) => {
  const profile = await profileModel.getProfileByUserId(userId);
  if (!profile) {
    const error = new Error('Profil introuvable.');
    error.statusCode = 404;
    throw error;
  }

  const updatedProfile = await profileModel.updateProfile(userId, {
    first_name: data.first_name,
    last_name: data.last_name,
    phone: data.phone,
    address: data.address,
    profile_image: data.profile_image,
  });

  return updatedProfile;
};

exports.updatePassword = async (userId, data) => {
  const profile = await profileModel.getProfileWithPasswordByUserId(userId);
  if (!profile) {
    const error = new Error('Profil introuvable.');
    error.statusCode = 404;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(data.current_password, profile.password);
  if (!isPasswordValid) {
    const error = new Error('Mot de passe actuel incorrect.');
    error.statusCode = 401;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(data.new_password, 10);
  await profileModel.updatePassword(userId, hashedPassword);

  return { message: 'Mot de passe modifié avec succès.' };
};
