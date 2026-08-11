const { pool } = require('../config/db');

const getAllRegistrations = async () => {
  const query = `
    SELECT
      r.registration_id,
      r.registration_date,
      r.status,
      r.remarks,
      u.user_id,
      u.first_name,
      u.last_name,
      u.email,
      s.session_id,
      s.session_name,
      s.start_date,
      s.end_date,
      f.formation_id,
      f.title AS formation_title
    FROM registrations r
    INNER JOIN users u ON r.user_id = u.user_id
    INNER JOIN sessions s ON r.session_id = s.session_id
    INNER JOIN formations f ON s.formation_id = f.formation_id
    ORDER BY r.registration_id
  `;
  const result = await pool.query(query);
  return result.rows;
};

const getRegistrationsByUser = async (userId) => {
  const query = `
    SELECT
      r.*, 
      s.session_name,
      s.start_date,
      s.end_date,
      f.title AS formation_title,
      f.price AS formation_price
    FROM registrations r
    INNER JOIN sessions s ON r.session_id = s.session_id
    INNER JOIN formations f ON s.formation_id = f.formation_id
    WHERE r.user_id = $1
    ORDER BY r.registration_id
  `;
  const result = await pool.query(query, [userId]);
  return result.rows;
};

const findBySessionAndUser = async (sessionId, userId) => {
  const query = `
    SELECT *
    FROM registrations
    WHERE session_id = $1 AND user_id = $2
    LIMIT 1
  `;
  const result = await pool.query(query, [sessionId, userId]);
  return result.rows[0] || null;
};

const getByIdWithDetails = async (registrationId) => {
  const query = `
    SELECT
      r.*, 
      u.user_id AS user_id,
      u.first_name,
      u.last_name,
      u.email,
      s.session_name,
      s.start_date,
      s.end_date,
      f.formation_id,
      f.title AS formation_title,
      f.price AS formation_price
    FROM registrations r
    INNER JOIN users u ON r.user_id = u.user_id
    INNER JOIN sessions s ON r.session_id = s.session_id
    INNER JOIN formations f ON s.formation_id = f.formation_id
    WHERE r.registration_id = $1
    LIMIT 1
  `;
  const result = await pool.query(query, [registrationId]);
  return result.rows[0] || null;
};

const getById = async (registrationId) => {
  const query = 'SELECT * FROM registrations WHERE registration_id = $1 LIMIT 1';
  const result = await pool.query(query, [registrationId]);
  return result.rows[0] || null;
};

const createRegistration = async (data) => {
  const query = `
    INSERT INTO registrations (
      user_id,
      session_id,
      status
    ) VALUES ($1, $2, $3)
    RETURNING *
  `;

  const values = [data.user_id, data.session_id, data.status || 'Confirmée'];
  const result = await pool.query(query, values);
  return result.rows[0];
};

const updateStatus = async (registrationId, status) => {
  const query = `
    UPDATE registrations
    SET
      status=$1,
      updated_at=CURRENT_TIMESTAMP
    WHERE registration_id=$2
    RETURNING *
  `;

  const result = await pool.query(query, [
    status,
    registrationId,
  ]);

  return result.rows[0] || null;
};

const deleteRegistration = async (registrationId) => {
  const query = 'DELETE FROM registrations WHERE registration_id = $1';
  const result = await pool.query(query, [registrationId]);
  return result.rowCount > 0;
};

module.exports = {
  getAllRegistrations,
  getRegistrationsByUser,
  findBySessionAndUser,
  getById,
  getByIdWithDetails,
  createRegistration,
  deleteRegistration,
  updateStatus,
  getRegistrationsByFormationId,
  getRegistrationsBySessionId,
};

async function getRegistrationsByFormationId(formationId) {
  const query = `
    SELECT r.registration_id, r.user_id
    FROM registrations r
    JOIN sessions s ON r.session_id = s.session_id
    WHERE s.formation_id = $1
  `;

  const result = await pool.query(query, [formationId]);
  return result.rows || [];
}

async function getRegistrationsBySessionId(sessionId) {
  const query = `
    SELECT registration_id, user_id
    FROM registrations
    WHERE session_id = $1
  `;

  const result = await pool.query(query, [sessionId]);
  return result.rows || [];
}
