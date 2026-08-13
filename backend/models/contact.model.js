const { pool } = require('../config/db');

const getAllMessages = async () => {
  const query = `
    SELECT *
    FROM contact_messages
    ORDER BY created_at DESC
  `;

  const result = await pool.query(query);
  return result.rows;
};

const getMessageById = async (contactId) => {
  const query = `
    SELECT *
    FROM contact_messages
    WHERE contact_id = $1
    LIMIT 1
  `;

  const result = await pool.query(query, [contactId]);
  return result.rows[0] || null;
};

const createMessage = async (data) => {
  const query = `
    INSERT INTO contact_messages (
      first_name,
      last_name,
      email,
      phone,
      subject,
      message
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
  `;

  const values = [
    data.first_name,
    data.last_name,
    data.email,
    data.phone || null,
    data.subject,
    data.message,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

const updateMessageStatus = async (contactId, status) => {
  const query = `
    UPDATE contact_messages
    SET
      status = $1,
      updated_at = CURRENT_TIMESTAMP
    WHERE contact_id = $2
    RETURNING *
  `;

  const result = await pool.query(query, [status, contactId]);
  return result.rows[0] || null;
};

const deleteMessage = async (contactId) => {
  const query = `
    DELETE FROM contact_messages
    WHERE contact_id = $1
  `;

  const result = await pool.query(query, [contactId]);
  return result.rowCount > 0;
};

module.exports = {
  getAllMessages,
  getMessageById,
  createMessage,
  updateMessageStatus,
  deleteMessage,
};