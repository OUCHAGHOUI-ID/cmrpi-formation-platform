const contactService = require('../services/contact.service');

exports.getAllMessages = async (req, res) => {
  try {
    const messages = await contactService.getAllMessages();

    res.status(200).json({
      success: true,
      data: messages,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getMessageById = async (req, res) => {
  try {
    const message = await contactService.getMessageById(req.params.id);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message introuvable.',
      });
    }

    res.status(200).json({
      success: true,
      data: message,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.createMessage = async (req, res) => {
  try {
    const message = await contactService.createMessage(req.body);

    res.status(201).json({
      success: true,
      message: 'Votre message a bien été envoyé.',
      data: message,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateMessageStatus = async (req, res) => {
  try {
    const message = await contactService.updateMessageStatus(
      req.params.id,
      req.body.status
    );

    res.status(200).json({
      success: true,
      message: 'Statut du message mis à jour.',
      data: message,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    await contactService.deleteMessage(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Message supprimé.',
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: false,
      message: error.message,
    });
  }
};