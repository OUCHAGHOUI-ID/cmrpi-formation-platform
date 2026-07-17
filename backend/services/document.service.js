const documentModel = require('../models/document.model');
const registrationModel = require('../models/registration.model');

exports.getAllDocuments = async () => {
  return await documentModel.getAllDocuments();
};

exports.getDocumentById = async (documentId) => {
  return await documentModel.getDocumentById(documentId);
};

exports.createDocument = async (data) => {
  const registration = await registrationModel.getById(data.registration_id);
  if (!registration) {
    const error = new Error('Inscription introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await documentModel.createDocument(data);
};

exports.updateDocument = async (documentId, data) => {
  const document = await documentModel.getDocumentById(documentId);
  if (!document) {
    const error = new Error('Document introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await documentModel.updateDocument(documentId, data);
};

exports.deleteDocument = async (documentId) => {
  const document = await documentModel.getDocumentById(documentId);
  if (!document) {
    const error = new Error('Document introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await documentModel.deleteDocument(documentId);
};
