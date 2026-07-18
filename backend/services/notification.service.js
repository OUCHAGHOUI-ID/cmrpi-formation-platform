const notificationModel = require('../models/notification.model');
const userModel = require('../models/user.model');

exports.getAllNotifications = async () => {
  return await notificationModel.getAllNotifications();
};

exports.getNotificationById = async (notificationId) => {
  return await notificationModel.getNotificationById(notificationId);
};

exports.getNotificationsByUser = async (userId) => {
  return await notificationModel.getNotificationsByUser(userId);
};

exports.createNotification = async (data) => {
  const user = await userModel.findById(data.user_id);
  if (!user) {
    const error = new Error('Utilisateur introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await notificationModel.createNotification(data);
};

exports.updateNotification = async (notificationId, data) => {
  const notification = await notificationModel.getNotificationById(notificationId);
  if (!notification) {
    const error = new Error('Notification introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await notificationModel.updateNotification(notificationId, data);
};

exports.deleteNotification = async (notificationId) => {
  const notification = await notificationModel.getNotificationById(notificationId);
  if (!notification) {
    const error = new Error('Notification introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await notificationModel.deleteNotification(notificationId);
};
