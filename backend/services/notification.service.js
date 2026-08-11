const notificationModel = require('../models/notification.model');
const userModel = require('../models/user.model');

/*
=====================================================
 RÉCUPÉRER TOUTES LES NOTIFICATIONS
=====================================================
*/

exports.getAllNotifications = async () => {
  return await notificationModel.getAllNotifications();
};

/*
=====================================================
 RÉCUPÉRER UNE NOTIFICATION PAR ID
=====================================================
*/

exports.getNotificationById = async (notificationId) => {
  return await notificationModel.getNotificationById(notificationId);
};

/*
=====================================================
 RÉCUPÉRER LES NOTIFICATIONS D'UN UTILISATEUR
=====================================================
*/

exports.getNotificationsByUser = async (userId) => {
  return await notificationModel.getNotificationsByUser(userId);
};

/*
=====================================================
 CRÉER UNE NOTIFICATION
=====================================================
*/

exports.createNotification = async (data) => {
  const user = await userModel.findById(data.user_id);

  if (!user) {
    const error = new Error('Utilisateur introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await notificationModel.createNotification({
    user_id: data.user_id,
    title: data.title,
    message: data.message,
    is_read: data.is_read ?? false,
  });
};

/*
=====================================================
 NOTIFIER UN UTILISATEUR
=====================================================

Cette fonction sera utilisée automatiquement
par les autres services du backend.

Exemple :

await notificationService.notifyUser(
  userId,
  'Paiement confirmé',
  'Votre paiement a été confirmé.'
);

=====================================================
*/

exports.notifyUser = async (userId, title, message) => {
  if (!userId) {
    console.warn(
      '⚠️ Impossible de créer une notification : userId manquant.'
    );

    return null;
  }

  if (!title || !message) {
    console.warn(
      '⚠️ Impossible de créer une notification : titre ou message manquant.'
    );

    return null;
  }

  try {
    const user = await userModel.findById(userId);

    if (!user) {
      console.warn(
        `⚠️ Impossible de créer la notification : utilisateur ${userId} introuvable.`
      );

      return null;
    }

    const notification =
      await notificationModel.createNotification({
        user_id: Number(userId),
        title: title.trim(),
        message: message.trim(),
        is_read: false,
      });

    console.log(
      `🔔 Notification créée pour l'utilisateur ${userId}.`
    );

    return notification;
  } catch (error) {
    console.error(
      `❌ Erreur création notification pour l'utilisateur ${userId}:`,
      error
    );

    /*
     * On ne bloque pas l'action principale
     * si la notification échoue.
     *
     * Exemple :
     * un paiement réussi doit rester réussi
     * même si la notification n'a pas pu être créée.
     */
    return null;
  }
};

/*
=====================================================
 NOTIFIER PLUSIEURS UTILISATEURS
=====================================================

Exemple :

await notificationService.notifyUsers(
  [1, 2, 3],
  'Nouvelle inscription',
  'Un nouvel apprenant vient de s’inscrire.'
);

=====================================================
*/

const formatAmount = (amount) => {
  if (amount === undefined || amount === null) {
    return 'un montant';
  }

  if (typeof amount === 'number') {
    return amount.toString();
  }

  return String(amount);
};

const getAdminIds = async () => {
  const admins = await userModel.getUsersByRoleName('Administrateur');
  return (admins || []).map((admin) => admin.user_id).filter(Boolean);
};

exports.notifyUsers = async (userIds, title, message) => {
  if (!Array.isArray(userIds) || userIds.length === 0) {
    console.warn(
      '⚠️ Aucun utilisateur à notifier.'
    );

    return [];
  }

  const notifications = [];

  for (const userId of userIds) {
    const notification = await exports.notifyUser(
      userId,
      title,
      message
    );

    if (notification) {
      notifications.push(notification);
    }
  }

  return notifications;
};

exports.notifyAdmins = async (title, message) => {
  try {
    const adminIds = await getAdminIds();
    if (adminIds.length === 0) {
      console.warn('⚠️ Aucun administrateur trouvé pour notifier.');
      return [];
    }

    return await exports.notifyUsers(adminIds, title, message);
  } catch (error) {
    console.error('❌ Erreur notification admins :', error);
    return [];
  }
};

exports.notifyRegistrationCreated = async ({ userId, learnerName, formationTitle }) => {
  try {
    const learnerPromise = exports.notifyUser(
      userId,
      'Inscription enregistrée',
      `Votre inscription à la formation ${formationTitle} a été enregistrée.`
    );

    const adminPromise = exports.notifyAdmins(
      'Nouvelle inscription',
      `L'apprenant ${learnerName || 'un apprenant'} vient de s'inscrire à la formation ${formationTitle}.`
    );

    return await Promise.all([learnerPromise, adminPromise]);
  } catch (error) {
    console.error('❌ Erreur notification inscription :', error);
    return [];
  }
};

exports.notifyPaymentSucceeded = async ({ userId, learnerName, amount, formationTitle }) => {
  try {
    const amountText = formatAmount(amount);

    const learnerPromise = exports.notifyUser(
      userId,
      'Paiement confirmé',
      `Votre paiement de ${amountText} pour la formation ${formationTitle} a été confirmé.`
    );

    const adminPromise = exports.notifyAdmins(
      'Nouveau paiement',
      `Un paiement de ${amountText} a été effectué par ${learnerName}.`
    );

    return await Promise.all([learnerPromise, adminPromise]);
  } catch (error) {
    console.error('❌ Erreur notification paiement :', error);
    return [];
  }
};

exports.notifySessionCreated = async ({ userIds, formationTitle, sessionName }) => {
  try {
    const learnerNotifications = await exports.notifyUsers(
      userIds,
      'Nouvelle session disponible',
      `Une nouvelle session est disponible pour la formation ${formationTitle}.`
    );

    const adminNotifications = await exports.notifyAdmins(
      'Session créée',
      `La session ${sessionName || ''} a été créée pour la formation ${formationTitle}.`
    );

    return [...learnerNotifications, ...adminNotifications];
  } catch (error) {
    console.error('❌ Erreur notification session créée :', error);
    return [];
  }
};

exports.notifySessionUpdated = async ({ userIds, formationTitle, sessionName }) => {
  try {
    const learnerNotifications = await exports.notifyUsers(
      userIds,
      'Session mise à jour',
      `La session de la formation ${formationTitle} a été mise à jour.`
    );

    const adminNotifications = await exports.notifyAdmins(
      'Session modifiée',
      `La session ${sessionName || ''} de la formation ${formationTitle} a été modifiée.`
    );

    return [...learnerNotifications, ...adminNotifications];
  } catch (error) {
    console.error('❌ Erreur notification session modifiée :', error);
    return [];
  }
};

exports.notifySessionCancelled = async ({ userIds, formationTitle, sessionName }) => {
  try {
    const learnerNotifications = await exports.notifyUsers(
      userIds,
      'Session annulée',
      `La session ${sessionName || ''} de la formation ${formationTitle} a été annulée.`
    );

    const adminNotifications = await exports.notifyAdmins(
      'Session annulée',
      `La session ${sessionName || ''} de la formation ${formationTitle} a été annulée.`
    );

    return [...learnerNotifications, ...adminNotifications];
  } catch (error) {
    console.error('❌ Erreur notification session annulée :', error);
    return [];
  }
};

exports.notifyDocumentCreated = async ({ userIds, userId, formationTitle }) => {
  try {
    const message = `Un nouveau document est disponible pour votre formation ${formationTitle}.`;

    if (userId) {
      const notification = await exports.notifyUser(
        userId,
        'Nouveau document disponible',
        message
      );
      return notification ? [notification] : [];
    }

    return await exports.notifyUsers(
      userIds,
      'Nouveau document disponible',
      message
    );
  } catch (error) {
    console.error('❌ Erreur notification document :', error);
    return [];
  }
};

exports.notifyCertificateCreated = async ({ userId, formationTitle }) => {
  try {
    const learnerNotification = await exports.notifyUser(
      userId,
      'Certificat disponible',
      `Votre certificat de participation à la formation ${formationTitle} est maintenant disponible.`
    );

    const adminNotifications = await exports.notifyAdmins(
      'Certificat généré',
      `Un certificat a été généré pour la formation ${formationTitle}.`
    );

    const results = [];
    if (learnerNotification) {
      results.push(learnerNotification);
    }
    return [...results, ...adminNotifications];
  } catch (error) {
    console.error('❌ Erreur notification certificat :', error);
    return [];
  }
};

exports.notifyFormationCreated = async ({ formationTitle }) => {
  try {
    return await exports.notifyAdmins(
      'Formation créée',
      `La formation ${formationTitle} a été créée.`
    );
  } catch (error) {
    console.error('❌ Erreur notification formation créée :', error);
    return [];
  }
};

exports.notifyUserCreated = async ({ userId, userName }) => {
  try {
    const learnerNotification = await exports.notifyUser(
      userId,
      'Bienvenue sur CMRPI',
      `Bienvenue sur la plateforme CMRPI, ${userName || 'Apprenant'}.`
    );

    const adminNotifications = await exports.notifyAdmins(
      'Nouvel utilisateur',
      `Un nouvel utilisateur vient de créer un compte.`
    );

    const results = [];
    if (learnerNotification) {
      results.push(learnerNotification);
    }
    return [...results, ...adminNotifications];
  } catch (error) {
    console.error('❌ Erreur notification nouvel utilisateur :', error);
    return [];
  }
};

/*
=====================================================
 METTRE À JOUR UNE NOTIFICATION
=====================================================
*/

exports.updateNotification = async (notificationId, data) => {
  const notification =
    await notificationModel.getNotificationById(
      notificationId
    );

  if (!notification) {
    const error = new Error(
      'Notification introuvable.'
    );

    error.statusCode = 404;

    throw error;
  }

  return await notificationModel.updateNotification(
    notificationId,
    data
  );
};

/*
=====================================================
 SUPPRIMER UNE NOTIFICATION
=====================================================
*/

exports.deleteNotification = async (notificationId) => {
  const notification =
    await notificationModel.getNotificationById(
      notificationId
    );

  if (!notification) {
    const error = new Error(
      'Notification introuvable.'
    );

    error.statusCode = 404;

    throw error;
  }

  return await notificationModel.deleteNotification(
    notificationId
  );
};