const { pool } = require('../config/db');

const getAllDocuments = async () => {
  const query = `
    SELECT
      document_id,
      registration_id,
      document_name AS title,
      file_url,
      document_type,
      uploaded_at,
      created_at,
      updated_at
    FROM documents
    ORDER BY created_at DESC, document_id DESC
  `;
  const result = await pool.query(query);
  return result.rows;
};

const getDocumentById = async (documentId) => {
  const query = `
    SELECT
      d.document_id,
      d.registration_id,
      d.document_name AS title,
      d.file_url,
      d.document_type,
      d.uploaded_at,
      d.created_at,
      d.updated_at,
      u.user_id
    FROM documents d
    LEFT JOIN registrations r ON d.registration_id = r.registration_id
    LEFT JOIN users u ON r.user_id = u.user_id
    WHERE d.document_id = $1
    LIMIT 1
  `;
  const result = await pool.query(query, [documentId]);
  return result.rows[0] || null;
};

const getDocumentsByUser = async (userId) => {
  const query = `
    SELECT
      d.document_id,
      d.registration_id,
      d.document_name AS title,
      d.file_url,
      d.document_type,
      d.uploaded_at,
      d.created_at,
      d.updated_at,
      f.title AS formation_title
    FROM documents d
    INNER JOIN registrations r ON d.registration_id = r.registration_id
    INNER JOIN users u ON r.user_id = u.user_id
    LEFT JOIN sessions s ON r.session_id = s.session_id
    LEFT JOIN formations f ON s.formation_id = f.formation_id
    WHERE u.user_id = $1
    ORDER BY d.created_at DESC, d.document_id DESC
  `;
  const result = await pool.query(query, [userId]);
  return result.rows;
};

const createDocument = async (data) => {
  const query = `
    INSERT INTO documents (
      registration_id,
      document_name,
      file_url,
      document_type
    ) VALUES ($1, $2, $3, $4)
    RETURNING document_id, registration_id, document_name AS title, file_url, document_type, created_at, updated_at
  `;
  const values = [
    data.registration_id,
    data.title || data.document_name || '',
    data.file_url || null,
    data.document_type || null,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

const updateDocument = async (documentId, data) => {
  const fields = [];
  const values = [];

  if (data.title !== undefined) {
    fields.push(`document_name = $${fields.length + 1}`);
    values.push(data.title || '');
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
    RETURNING document_id, registration_id, document_name AS title, file_url, document_type, created_at, updated_at
  `;

  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

const deleteDocument = async (documentId) => {
  const query = 'DELETE FROM documents WHERE document_id = $1';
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
