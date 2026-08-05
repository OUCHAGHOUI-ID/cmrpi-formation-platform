const path = require('path');
const documentModel = require('../models/document.model');
const formationModel = require('../models/formation.model');
const registrationModel = require('../models/registration.model');
const notificationService = require('./notification.service');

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

  const created = await documentModel.createDocument({
    registration_id: numericRegistrationId,
    formation_id: Number(formationId),
    title: data.title || data.document_name || '',
    file_url: fileUrl,
    document_type: documentType,
  });

  (async () => {
    try {
      const title = created?.title || 'Nouveau document';
      const formationTitle = formation.title || 'la formation';

      if (numericRegistrationId) {
        const reg = await registrationModel.getByIdWithDetails(numericRegistrationId);
        if (reg && reg.user_id) {
          await notificationService.notifyDocumentCreated({
            userId: Number(reg.user_id),
            formationTitle,
          });
        }
      } else {
        const regs = await registrationModel.getRegistrationsByFormationId(Number(formationId));
        const userIds = Array.from(new Set((regs || []).map(r => r.user_id).filter(Boolean)));
        if (userIds.length > 0) {
          await notificationService.notifyDocumentCreated({
            userIds,
            formationTitle,
          });
        }
      }
    } catch (err) {
      console.error('❌ Erreur notifications création document :', err);
    }
  })();

  return created;
};

const updateDocument = async (documentId, data) => {
  if (data.file && !data.file_url) {
    data.file_url = buildFileUrl(data.file);
  }

  const updated = await documentModel.updateDocument(documentId, data);

  (async () => {
    try {
      const doc = await documentModel.getDocumentById(documentId);
      const title = doc?.title || data.title || 'document';

      if (doc?.registration_id) {
        const reg = await registrationModel.getByIdWithDetails(doc.registration_id);
        if (reg && reg.user_id) {
          await notificationService.notifyUser(
            Number(reg.user_id),
            'Document mis à jour',
            `Le document ${title} de votre formation a été mis à jour.`
          );
        }
      } else if (doc?.formation_id) {
        const regs = await registrationModel.getRegistrationsByFormationId(doc.formation_id);
        const userIds = Array.from(new Set((regs || []).map(r => r.user_id).filter(Boolean)));
        if (userIds.length > 0) {
          await notificationService.notifyUsers(
            userIds,
            'Document mis à jour',
            `Un document de votre formation (${title}) a été mis à jour.`
          );
        }
      }
    } catch (err) {
      console.error('❌ Erreur notifications mise à jour document :', err);
    }
  })();

  return updated;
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
