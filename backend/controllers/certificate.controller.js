const certificateService = require('../services/certificate.service');

exports.getAllCertificates = async (req, res) => {
  try {
    const certificates = await certificateService.getAllCertificates();
    res.status(200).json(certificates);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.getCertificateById = async (req, res) => {
  try {
    const certificate = await certificateService.getCertificateById(req.params.id);
    if (!certificate) {
      return res.status(404).json({ message: 'Certificat introuvable.' });
    }
    res.status(200).json(certificate);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.createCertificate = async (req, res) => {
  try {
    const certificate = await certificateService.createCertificate(req.body);
    res.status(201).json(certificate);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.updateCertificate = async (req, res) => {
  try {
    const certificate = await certificateService.updateCertificate(req.params.id, req.body);
    if (!certificate) {
      return res.status(404).json({ message: 'Certificat introuvable.' });
    }
    res.status(200).json(certificate);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.deleteCertificate = async (req, res) => {
  try {
    const deleted = await certificateService.deleteCertificate(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Certificat introuvable.' });
    }
    res.status(200).json({ message: 'Certificat supprimé.' });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};
