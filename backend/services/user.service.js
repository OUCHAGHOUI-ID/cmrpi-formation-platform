const bcrypt = require('bcrypt');
const userModel = require('../models/user.model');
const roleModel = require('../models/role.model');
const notificationService = require('./notification.service');

exports.getAllUsers = async () => {
  return await userModel.getAllUsers();
};

exports.getUserById = async (userId) => {
  return await userModel.getUserById(userId);
};

exports.createUser = async (data) => {
  const existingUser = await userModel.findByEmail(data.email);
  if (existingUser) {
    const error = new Error('Cet email est déjà utilisé.');
    error.statusCode = 409;
    throw error;
  }

  const roleName = data.role_name || data.role || 'Apprenant';
  const role = await roleModel.findByName(roleName);
  if (!role) {
    const error = new Error(`Role introuvable : ${roleName}`);
    error.statusCode = 400;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);
  const user = await userModel.createUser({
    role_id: role.role_id,
    first_name: data.first_name,
    last_name: data.last_name,
    email: data.email,
    password: hashedPassword,
    phone: data.phone,
    address: data.address,
    profile_image: data.photo_url || data.profile_image,
    is_active: data.status === 'actif' || data.status === true || data.status === 'true',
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

  return await userModel.getUserById(user.user_id);
};

exports.updateUser = async (userId, data) => {
  const user = await userModel.getUserById(userId);
  if (!user) {
    const error = new Error('Utilisateur introuvable.');
    error.statusCode = 404;
    throw error;
  }

  if (data.email && data.email !== user.email) {
    const existingUser = await userModel.findByEmail(data.email);
    if (existingUser && existingUser.user_id !== user.user_id) {
      const error = new Error('Cet email est déjà utilisé.');
      error.statusCode = 409;
      throw error;
    }
  }

  let roleId = null;
  if (data.role || data.role_name) {
    const role = await roleModel.findByName(data.role || data.role_name);
    if (!role) {
      const error = new Error(`Role introuvable : ${data.role || data.role_name}`);
      error.statusCode = 400;
      throw error;
    }
    roleId = role.role_id;
  }

  const payload = {
    first_name: data.first_name,
    last_name: data.last_name,
    email: data.email,
    password: data.password ? await bcrypt.hash(data.password, 10) : null,
    phone: data.phone,
    address: data.address,
    profile_image: data.photo_url || data.profile_image,
    is_active: data.status === 'actif' || data.status === true || data.status === 'true',
    role_id: roleId,
  };

  await userModel.updateUser(userId, payload);
  return await userModel.getUserById(userId);
};

exports.deleteUser = async (userId) => {
  return await userModel.deleteUser(userId);
};

exports.deactivateUser = async (userId) => {
  const user = await userModel.deactivateUser(userId);
  if (!user) {
    const error = new Error('Utilisateur introuvable.');
    error.statusCode = 404;
    throw error;
  }
  return user;
};
