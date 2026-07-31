const documentService = require('../services/document.service');

exports.getAllDocuments = async (req, res) => {
  try {
    const documents = req.user.role_name === 'Administrateur'
      ? await documentService.getAllDocuments()
      : await documentService.getDocumentsByUser(req.user.user_id);
    res.status(200).json(documents);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.getDocumentById = async (req, res) => {
  try {
    const document = await documentService.getDocumentById(req.params.id, req.user);
    if (!document) {
      return res.status(404).json({ message: 'Document introuvable.' });
    }
    res.status(200).json(document);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.createDocument = async (req, res) => {
  try {
    const document = await documentService.createDocument({ ...req.body, file: req.file });
    res.status(201).json(document);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.updateDocument = async (req, res) => {
  try {
    const document = await documentService.updateDocument(req.params.id, { ...req.body, file: req.file });
    if (!document) {
      return res.status(404).json({ message: 'Document introuvable.' });
    }
    res.status(200).json(document);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.deleteDocument = async (req, res) => {
  try {
    const deleted = await documentService.deleteDocument(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: 'Document introuvable.' });
    }
    res.status(200).json({ message: 'Document supprimé.' });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};
