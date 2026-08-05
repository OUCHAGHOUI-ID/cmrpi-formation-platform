const notificationService = require('../services/notification.service');

exports.getAllNotifications = async (req, res) => {
  try {
    const notifications = await notificationService.getAllNotifications();
    res.status(200).json(notifications);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.getMyNotifications = async (req, res) => {
  try {
    const notifications = await notificationService.getNotificationsByUser(req.user.user_id);
    res.status(200).json(notifications);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.getNotificationById = async (req, res) => {
  try {
    const notification = await notificationService.getNotificationById(req.params.id);
    if (!notification) {
      return res.status(404).json({ message: 'Notification introuvable.' });
    }
    res.status(200).json(notification);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.createNotification = async (req, res) => {
  try {
    const notification = await notificationService.createNotification(req.body);
    res.status(201).json({ message: 'Notification créée avec succès', notification });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.updateNotification = async (req, res) => {
  try {
    const notification = await notificationService.updateNotification(req.params.id, req.body);
    if (!notification) {
      return res.status(404).json({ message: 'Notification introuvable.' });
    }
    res.status(200).json({ message: 'Notification mise à jour avec succès' });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.deleteNotification = async (req, res) => {
  try {
    const deleted = await notificationService.deleteNotification(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Notification introuvable.' });
    }
    res.status(200).json({ message: 'Notification supprimée.' });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const notificationItem = await notificationService.getNotificationById(req.params.id);
    if (!notificationItem) {
      return res.status(404).json({ message: 'Notification introuvable.' });
    }

    // Vérifier que l'utilisateur est propriétaire ou admin
    if (req.user.role_name !== 'Administrateur' && notificationItem.user?.user_id !== req.user.user_id) {
      return res.status(403).json({ message: 'Action non autorisée.' });
    }

    const updatedNotification = await notificationService.updateNotification(req.params.id, { is_read: true });

    if (!updatedNotification) {
      return res.status(404).json({ message: 'Notification introuvable.' });
    }

    res.status(200).json({ data: updatedNotification, message: 'Notification marquée comme lue.' });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};
