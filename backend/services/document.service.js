const path = require('path');
const documentModel = require('../models/document.model');
const registrationModel = require('../models/registration.model');
const { extractRegistrationId } = require('../validators/document.validator');

const buildFileUrl = (file) => {
  if (!file) return null;
  const filename = file.filename || path.basename(file.path || '');
  return filename ? `/uploads/documents/${filename}` : null;
};

exports.getAllDocuments = async () => {
  return await documentModel.getAllDocuments();
};

exports.getDocumentsByUser = async (userId) => {
  return await documentModel.getDocumentsByUser(userId);
};

exports.getDocumentById = async (documentId, user) => {
  const document = await documentModel.getDocumentById(documentId);
  if (!document) {
    return null;
  }

  if (user.role_name !== 'Administrateur' && document.user_id !== user.user_id) {
    const error = new Error('Action non autorisée.');
    error.statusCode = 403;
    throw error;
  }

  return document;
};

exports.createDocument = async (data) => {
  const registrationId = extractRegistrationId(data);
  if (registrationId === null) {
    const error = new Error('Inscription invalide.');
    error.statusCode = 400;
    throw error;
  }

  const registration = await registrationModel.getById(registrationId);
  if (!registration) {
    const error = new Error('Inscription introuvable.');
    error.statusCode = 404;
    throw error;
  }

  const fileUrl = data.file_url || buildFileUrl(data.file);
  if (!fileUrl) {
    const error = new Error('Fichier requis.');
    error.statusCode = 400;
    throw error;
  }

  // determine document type from filename extension (e.g. pdf, docx)
  let documentType = null;
  const filename = data.file?.filename || path.basename(data.file?.path || '') || '';
  if (filename) {
    const ext = path.extname(filename).replace('.', '').toUpperCase();
    documentType = ext || 'FILE';
  } else if (data.document_type) {
    documentType = String(data.document_type).toUpperCase();
  } else {
    documentType = 'FILE';
  }

  return await documentModel.createDocument({
    registration_id: registrationId,
    title: data.title || data.document_name || '',
    file_url: fileUrl,
    document_type: documentType,
  });
};

exports.updateDocument = async (documentId, data) => {
  const document = await documentModel.getDocumentById(documentId);
  if (!document) {
    const error = new Error('Document introuvable.');
    error.statusCode = 404;
    throw error;
  }

  if (data.registration_id != null || data.registrationId != null) {
    const registrationId = extractRegistrationId(data);
    if (registrationId === null) {
      const error = new Error('Inscription invalide.');
      error.statusCode = 400;
      throw error;
    }

    if (registrationId !== Number(document.registration_id)) {
      const registration = await registrationModel.getById(registrationId);
      if (!registration) {
        const error = new Error('Inscription introuvable.');
        error.statusCode = 404;
        throw error;
      }
    }
  }

  const payload = {};
  if (data.title !== undefined) payload.title = data.title || '';
  if (data.file_url !== undefined || data.file) {
    payload.file_url = data.file_url || buildFileUrl(data.file);
  }
  if (data.file || data.document_type) {
    // derive or override document_type
    let documentType = null;
    const filename = data.file?.filename || path.basename(data.file?.path || '') || '';
    if (filename) {
      const ext = path.extname(filename).replace('.', '').toUpperCase();
      documentType = ext || 'FILE';
    } else if (data.document_type) {
      documentType = String(data.document_type).toUpperCase();
    }

    if (documentType) payload.document_type = documentType;
  }

  if (Object.keys(payload).length === 0) {
    return document;
  }

  return await documentModel.updateDocument(documentId, payload);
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
