const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');
const roleModel = require('../models/role.model');
const notificationService = require('./notification.service');

const JWT_SECRET = process.env.JWT_SECRET || 'change_me_for_production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '2h';

const buildToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
};

exports.registerUser = async (userData) => {
  const existingUser = await userModel.findByEmail(userData.email);
  if (existingUser) {
    const error = new Error('Cet email est déjà utilisé.');
    error.statusCode = 409;
    throw error;
  }

  const roleName = userData.role_name || 'Apprenant';
  const role = await roleModel.findByName(roleName);
  if (!role) {
    const error = new Error(`Role introuvable : ${roleName}`);
    error.statusCode = 400;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(userData.password, 10);
  const user = await userModel.createUser({
    role_id: role.role_id,
    first_name: userData.first_name,
    last_name: userData.last_name,
    email: userData.email,
    password: hashedPassword,
    phone: userData.phone,
    address: userData.address,
    profile_image: userData.profile_image,
    is_active: true,
  });

  const token = buildToken({
    user_id: user.user_id,
    email: user.email,
    role_id: user.role_id,
    role_name: role.role_name,
  });

  (async () => {
    try {
      await notificationService.notifyUserCreated({
        userId: Number(user.user_id),
        userName: `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Apprenant',
      });
    } catch (err) {
      console.error('❌ Erreur notification nouvel utilisateur :', err);
    }
  })();

  return {
    user: {
      user_id: user.user_id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      profile_image: user.profile_image,
      is_active: user.is_active,
      role: role.role_name,
      created_at: user.created_at,
      updated_at: user.updated_at,
    },
    token,
  };
};

exports.loginUser = async (credentials) => {
  const user = await userModel.findByEmail(credentials.email);
  if (!user) {
    const error = new Error('Identifiants invalides.');
    error.statusCode = 401;
    throw error;
  }

  if (!user.is_active) {
    const error = new Error('Compte inactif. Contactez l’administrateur.');
    error.statusCode = 403;
    throw error;
  }

  const passwordMatches = await bcrypt.compare(credentials.password, user.password);
  if (!passwordMatches) {
    const error = new Error('Identifiants invalides.');
    error.statusCode = 401;
    throw error;
  }

  const role = await roleModel.findById(user.role_id);
  const token = buildToken({
    user_id: user.user_id,
    email: user.email,
    role_id: user.role_id,
    role_name: role ? role.role_name : null,
  });

  return {
    user: {
      user_id: user.user_id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      profile_image: user.profile_image,
      is_active: user.is_active,
      role: role ? role.role_name : null,
      created_at: user.created_at,
      updated_at: user.updated_at,
    },
    token,
  };
};

exports.getProfile = async (userId) => {
  const user = await userModel.findByIdWithRole(userId);

  if (!user) {
    const error = new Error('Utilisateur introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return user;
};

exports.updateProfile = async (userId, userData) => {
  const user = await userModel.updateProfile(userId, userData);

  if (!user) {
    const error = new Error('Utilisateur introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return userModel.findByIdWithRole(userId);
};

exports.changePassword = async (userId, passwordData) => {
  const user = await userModel.findById(userId);
  if (!user) {
    const error = new Error('Utilisateur introuvable.');
    error.statusCode = 404;
    throw error;
  }

  const passwordMatches = await bcrypt.compare(passwordData.current_password, user.password);
  if (!passwordMatches) {
    const error = new Error('Mot de passe actuel incorrect.');
    error.statusCode = 401;
    throw error;
  }

  await userModel.updatePassword(userId, await bcrypt.hash(passwordData.new_password, 10));
  return { message: 'Mot de passe modifié avec succès.' };
};
