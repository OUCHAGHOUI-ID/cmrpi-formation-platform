const contactModel = require('../models/contact.model');
const { sendContactEmail } = require('../config/mail');

exports.getAllMessages = async () => {
  return await contactModel.getAllMessages();
};

exports.getMessageById = async (contactId) => {
  return await contactModel.getMessageById(contactId);
};

exports.createMessage = async (data) => {
  // 1. Enregistrer le message dans PostgreSQL
  const contact = await contactModel.createMessage(data);

  try {
    // 2. Envoyer le message à l'administrateur
    await sendContactEmail(contact);

    return contact;
  } catch (error) {
    console.error('Erreur envoi email contact:', {
      code: error && error.code,
      command: error && error.command,
      response: error && error.response,
      responseCode: error && error.responseCode,
      message: error && error.message,
    });

    // Le message reste enregistré en base.
    // On signale l'erreur pour pouvoir la traiter.
    const emailError = new Error(
      'Votre message a été enregistré, mais son envoi par email a échoué.'
    );

    emailError.statusCode = 500;

    throw emailError;
  }
};

exports.updateMessageStatus = async (contactId, status) => {
  const contact = await contactModel.getMessageById(contactId);

  if (!contact) {
    const error = new Error('Message introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await contactModel.updateMessageStatus(contactId, status);
};

exports.deleteMessage = async (contactId) => {
  const contact = await contactModel.getMessageById(contactId);

  if (!contact) {
    const error = new Error('Message introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await contactModel.deleteMessage(contactId);
};