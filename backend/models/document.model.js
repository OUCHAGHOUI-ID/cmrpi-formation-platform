const { pool } = require('../config/db');

const getAllDocuments = async () => {
  const query = 'SELECT * FROM documents ORDER BY document_id';
  const result = await pool.query(query);
  return result.rows;
};

const getDocumentById = async (documentId) => {
  const query = 'SELECT * FROM documents WHERE document_id = $1 LIMIT 1';
  const result = await pool.query(query, [documentId]);
  return result.rows[0] || null;
};

const createDocument = async (data) => {
  const query = `
    INSERT INTO documents (
      registration_id,
      document_name,
      file_url,
      document_type
    ) VALUES ($1, $2, $3, $4)
    RETURNING *
  `;
  const values = [
    data.registration_id,
    data.document_name,
    data.file_url,
    data.document_type,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

const updateDocument = async (documentId, data) => {
  const query = `
    UPDATE documents
    SET
      document_name = $1,
      file_url = $2,
      document_type = $3,
      updated_at = CURRENT_TIMESTAMP
    WHERE document_id = $4
    RETURNING *
  `;
  const values = [
    data.document_name,
    data.file_url,
    data.document_type,
    documentId,
  ];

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
  getDocumentById,
  createDocument,
  updateDocument,
  deleteDocument,
};
