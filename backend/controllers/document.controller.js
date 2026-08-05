const documentService = require('../services/document.service');


// =====================================================
// GET TOUS LES DOCUMENTS
// =====================================================

exports.getAllDocuments = async (req, res) => {
  try {

    const documents =
      req.user.role_name === 'Administrateur'
        ? await documentService.getAllDocuments()
        : await documentService.getDocumentsByUser(
            req.user.user_id
          );

    res.status(200).json(documents);

  } catch (error) {

    console.error(
      '❌ Erreur récupération documents :',
      error
    );

    res.status(
      error.statusCode || 500
    ).json({
      message: error.message,
    });
  }
};


// =====================================================
// GET DOCUMENT PAR ID
// =====================================================

exports.getDocumentById = async (req, res) => {
  try {

    const document =
      await documentService.getDocumentById(
        req.params.id,
        req.user
      );


    if (!document) {

      return res.status(404).json({
        message: 'Document introuvable.',
      });
    }


    res.status(200).json(document);

  } catch (error) {

    console.error(
      '❌ Erreur récupération document :',
      error
    );

    res.status(
      error.statusCode || 500
    ).json({
      message: error.message,
    });
  }
};


// =====================================================
// CREATE DOCUMENT
// ADMIN
// =====================================================

exports.createDocument = async (req, res) => {
  try {

    const data = {
      ...req.body,

      // IMPORTANT :
      // formation_id vient du formulaire admin
      formation_id:
        req.body.formation_id ||
        req.body.formationId,

      file: req.file,
    };


    const document =
      await documentService.createDocument(
        data
      );


    res.status(201).json(document);

  } catch (error) {

    console.error(
      '❌ Erreur création document :',
      error
    );

    res.status(
      error.statusCode || 500
    ).json({
      message: error.message,
    });
  }
};


// =====================================================
// UPDATE DOCUMENT
// ADMIN
// =====================================================

exports.updateDocument = async (req, res) => {
  try {

    const data = {
      ...req.body,

      formation_id:
        req.body.formation_id ||
        req.body.formationId,

      file: req.file,
    };


    const document =
      await documentService.updateDocument(
        req.params.id,
        data
      );


    if (!document) {

      return res.status(404).json({
        message: 'Document introuvable.',
      });
    }


    res.status(200).json(document);

  } catch (error) {

    console.error(
      '❌ Erreur modification document :',
      error
    );

    res.status(
      error.statusCode || 500
    ).json({
      message: error.message,
    });
  }
};


// =====================================================
// DELETE DOCUMENT
// ADMIN
// =====================================================

exports.deleteDocument = async (req, res) => {
  try {

    const deleted =
      await documentService.deleteDocument(
        req.params.id
      );


    if (!deleted) {

      return res.status(404).json({
        message: 'Document introuvable.',
      });
    }


    res.status(200).json({
      message: 'Document supprimé.',
    });

  } catch (error) {

    console.error(
      '❌ Erreur suppression document :',
      error
    );

    res.status(
      error.statusCode || 500
    ).json({
      message: error.message,
    });
  }
};