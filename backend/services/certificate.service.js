const certificateModel = require('../models/certificate.model');
const registrationModel = require('../models/registration.model');

exports.getAllCertificates = async () => {
  return await certificateModel.getAllCertificates();
};

exports.getCertificateById = async (certificateId) => {
  return await certificateModel.getCertificateById(certificateId);
};

exports.createCertificate = async (data) => {
  const registration = await registrationModel.getById(data.registration_id);
  if (!registration) {
    const error = new Error('Inscription introuvable.');
    error.statusCode = 404;
    throw error;
  }

  const existingCertificate = await certificateModel.findByRegistrationId(data.registration_id);
  if (existingCertificate) {
    const error = new Error('Cette inscription possède déjà un certificat.');
    error.statusCode = 409;
    throw error;
  }

  return await certificateModel.createCertificate(data);
};

exports.updateCertificate = async (certificateId, data) => {
  const certificate = await certificateModel.getCertificateById(certificateId);
  if (!certificate) {
    const error = new Error('Certificat introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await certificateModel.updateCertificate(certificateId, data);
};

exports.deleteCertificate = async (certificateId) => {
  const certificate = await certificateModel.getCertificateById(certificateId);
  if (!certificate) {
    const error = new Error('Certificat introuvable.');
    error.statusCode = 404;
    throw error;
  }

  return await certificateModel.deleteCertificate(certificateId);
};
