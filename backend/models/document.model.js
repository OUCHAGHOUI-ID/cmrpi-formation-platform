const { pool } = require('../config/db');


// =====================================================
// GET TOUS LES DOCUMENTS
// ADMIN
// =====================================================

const getAllDocuments = async () => {
  const query = `
    SELECT
      d.document_id,
      d.registration_id,
      d.formation_id,
      d.document_name AS title,
      d.file_url,
      d.document_type,
      d.uploaded_at,
      d.created_at,
      d.updated_at,

      f.title AS formation_title

    FROM documents d

    LEFT JOIN formations f
      ON d.formation_id = f.formation_id

    ORDER BY
      d.created_at DESC,
      d.document_id DESC
  `;

  const result = await pool.query(query);

  return result.rows;
};


// =====================================================
// GET DOCUMENT PAR ID
// =====================================================

const getDocumentById = async (documentId) => {

  const query = `
    SELECT
      d.document_id,
      d.registration_id,
      d.formation_id,
      d.document_name AS title,
      d.file_url,
      d.document_type,
      d.uploaded_at,
      d.created_at,
      d.updated_at,

      f.title AS formation_title,

      r.user_id

    FROM documents d

    LEFT JOIN formations f
      ON d.formation_id = f.formation_id

    LEFT JOIN registrations r
      ON d.registration_id = r.registration_id

    WHERE d.document_id = $1

    LIMIT 1
  `;

  const result = await pool.query(query, [documentId]);

  return result.rows[0] || null;
};


// =====================================================
// GET DOCUMENTS D'UN APPRENANT
// =====================================================

const getDocumentsByUser = async (userId) => {

  const query = `
    SELECT DISTINCT
      d.document_id,
      d.registration_id,
      d.formation_id,

      d.document_name AS title,
      d.file_url,
      d.document_type,

      d.uploaded_at,
      d.created_at,
      d.updated_at,

      f.title AS formation_title

    FROM documents d

    INNER JOIN formations f
      ON d.formation_id = f.formation_id

    INNER JOIN sessions s
      ON s.formation_id = d.formation_id

    INNER JOIN registrations r
      ON r.session_id = s.session_id

    WHERE r.user_id = $1

    ORDER BY
      d.created_at DESC,
      d.document_id DESC
  `;

  const result = await pool.query(query, [userId]);

  return result.rows;
};


// =====================================================
// CREATE DOCUMENT
// =====================================================

const createDocument = async (data) => {

  const query = `
    INSERT INTO documents (
      registration_id,
      formation_id,
      document_name,
      file_url,
      document_type
    )
    VALUES ($1, $2, $3, $4, $5)

    RETURNING
      document_id,
      registration_id,
      formation_id,
      document_name AS title,
      file_url,
      document_type,
      created_at,
      updated_at
  `;

  const values = [
    data.registration_id || null,
    data.formation_id,
    data.title || data.document_name || '',
    data.file_url || null,
    data.document_type || null,
  ];

  const result = await pool.query(query, values);

  return result.rows[0];
};


// =====================================================
// UPDATE DOCUMENT
// =====================================================

const updateDocument = async (documentId, data) => {

  const fields = [];
  const values = [];

  if (data.title !== undefined) {
    fields.push(`document_name = $${fields.length + 1}`);
    values.push(data.title || '');
  }

  if (data.formation_id !== undefined) {
    fields.push(`formation_id = $${fields.length + 1}`);
    values.push(data.formation_id);
  }

  if (data.file_url !== undefined) {
    fields.push(`file_url = $${fields.length + 1}`);
    values.push(data.file_url || null);
  }

  if (data.document_type !== undefined) {
    fields.push(`document_type = $${fields.length + 1}`);
    values.push(data.document_type || null);
  }

  if (fields.length === 0) {
    return getDocumentById(documentId);
  }

  values.push(documentId);

  const query = `
    UPDATE documents

    SET
      ${fields.join(', ')},
      updated_at = CURRENT_TIMESTAMP

    WHERE document_id = $${values.length}

    RETURNING
      document_id,
      registration_id,
      formation_id,
      document_name AS title,
      file_url,
      document_type,
      created_at,
      updated_at
  `;

  const result = await pool.query(query, values);

  return result.rows[0] || null;
};


// =====================================================
// DELETE DOCUMENT
// =====================================================

const deleteDocument = async (documentId) => {

  const query = `
    DELETE FROM documents
    WHERE document_id = $1
  `;

  const result = await pool.query(query, [documentId]);

  return result.rowCount > 0;
};


module.exports = {
  getAllDocuments,
  getDocumentsByUser,
  getDocumentById,
  createDocument,
  updateDocument,
  deleteDocument,
};