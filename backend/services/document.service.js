const path = require('path');
const documentModel = require('../models/document.model');
const formationModel = require('../models/formation.model');
const registrationModel = require('../models/registration.model');

const buildFileUrl = (file) => {
  if (!file) {
    return null;
  }

  if (file.filename) {
    return `/uploads/documents/${file.filename}`;
  }

  if (file.path) {
    return `/uploads/documents/${path.basename(file.path)}`;
  }

  return null;
};

const getAllDocuments = async () => {
  return await documentModel.getAllDocuments();
};

const getDocumentsByUser = async (userId) => {
  return await documentModel.getDocumentsByUser(userId);
};

const getDocumentById = async (documentId, user) => {
  return await documentModel.getDocumentById(documentId);
};

const createDocument = async (data) => {
  const registrationIdRaw =
    data.registration_id ??
    data.registrationId;

  const registrationId =
    registrationIdRaw === undefined ||
    registrationIdRaw === null ||
    registrationIdRaw === ''
      ? null
      : registrationIdRaw;

  let formationIdRaw =
    data.formation_id ??
    data.formationId;

  let numericRegistrationId = null;
  let formationId = null;

  if (registrationId !== null) {
    const parsedRegistrationId = Number(registrationId);

    if (
      !Number.isInteger(parsedRegistrationId) ||
      parsedRegistrationId <= 0
    ) {
      const error = new Error('Inscription invalide.');
      error.statusCode = 400;
      throw error;
    }

    numericRegistrationId = parsedRegistrationId;

    const registration =
      await registrationModel.getByIdWithDetails(
        numericRegistrationId
      );

    if (!registration) {
      const error = new Error('Inscription introuvable.');
      error.statusCode = 404;
      throw error;
    }

    formationId = registration.formation_id;
  } else {
    formationId =
      formationIdRaw === undefined ||
      formationIdRaw === null ||
      formationIdRaw === ''
        ? null
        : Number(formationIdRaw);
  }

  if (
    formationId === undefined ||
    formationId === null ||
    !Number.isInteger(Number(formationId)) ||
    Number(formationId) <= 0
  ) {
    const error = new Error('Formation invalide.');
    error.statusCode = 400;
    throw error;
  }

  const formation =
    await formationModel.getFormationById(
      Number(formationId)
    );

  if (!formation) {
    const error = new Error('Formation introuvable.');
    error.statusCode = 404;
    throw error;
  }

  const fileUrl = buildFileUrl(data.file);

  if (!fileUrl) {
    const error = new Error('Fichier requis.');
    error.statusCode = 400;
    throw error;
  }

  const filename =
    data.file?.filename ||
    path.basename(data.file?.path || '') ||
    '';

  let documentType = 'FILE';

  if (filename) {
    const ext = path
      .extname(filename)
      .replace('.', '')
      .toUpperCase();

    documentType = ext || 'FILE';
  }

  return await documentModel.createDocument({
    registration_id: numericRegistrationId,
    formation_id: Number(formationId),
    title: data.title || data.document_name || '',
    file_url: fileUrl,
    document_type: documentType,
  });
};

const updateDocument = async (documentId, data) => {
  if (data.file && !data.file_url) {
    data.file_url = buildFileUrl(data.file);
  }

  return await documentModel.updateDocument(documentId, data);
};

const deleteDocument = async (documentId) => {
  return await documentModel.deleteDocument(documentId);
};

module.exports = {
  getAllDocuments,
  getDocumentsByUser,
  getDocumentById,
  createDocument,
  updateDocument,
  deleteDocument,
};
