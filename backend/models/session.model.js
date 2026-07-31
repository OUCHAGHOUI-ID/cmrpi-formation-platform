const { pool } = require('../config/db');

const getAllSessions = async () => {
  const query = `
    SELECT
      s.*,
      f.title AS formation_title,
      f.description,
      f.image,
      NULL AS location,
      c.category_name AS category
    FROM sessions s
    LEFT JOIN formations f
      ON s.formation_id = f.formation_id
    LEFT JOIN categories c
      ON f.category_id = c.category_id
    ORDER BY s.session_id
  `;

  const result = await pool.query(query);
  return result.rows;
};

const getSessionById = async (sessionId) => {
  const query = `
    SELECT
      s.*,
      f.title AS formation_title,
      f.description,
      f.image,
      NULL AS location,
      c.category_name AS category
    FROM sessions s
    LEFT JOIN formations f
      ON s.formation_id = f.formation_id
    LEFT JOIN categories c
      ON f.category_id = c.category_id
    WHERE s.session_id = $1
    LIMIT 1
  `;

  const result = await pool.query(query, [sessionId]);
  return result.rows[0] || null;
};

const findByName = async (sessionName) => {
  const query = `
    SELECT *
    FROM sessions
    WHERE LOWER(session_name) = LOWER($1)
    LIMIT 1
  `;
  const result = await pool.query(query, [sessionName]);
  return result.rows[0] || null;
};

const createSession = async (data) => {
  const query = `
    INSERT INTO sessions (
      formation_id,
      session_name,
      start_date,
      end_date,
      max_places,
      available_places,
      status
    ) VALUES ($1,$2,$3,$4,$5,$6,$7)
    RETURNING *
  `;

  const values = [
    data.formation_id,
    data.session_name,
    data.start_date,
    data.end_date,
    data.max_places,
    data.available_places ?? data.max_places,
    data.status ?? 'Ouverte',
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

const updateSession = async (sessionId, data) => {
  const query = `
    UPDATE sessions
    SET
      formation_id=$1,
      session_name=$2,
      start_date=$3,
      end_date=$4,
      max_places=$5,
      available_places=$6,
      status=$7,
      updated_at=CURRENT_TIMESTAMP
    WHERE session_id=$8
    RETURNING *
  `;

  const values = [
    data.formation_id,
    data.session_name,
    data.start_date,
    data.end_date,
    data.max_places,
    data.available_places ?? data.max_places,
    data.status ?? 'Ouverte',
    sessionId,
  ];

  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

const decrementAvailablePlaces = async (sessionId) => {
  const query = `
    UPDATE sessions
    SET available_places = available_places - 1
    WHERE session_id = $1
      AND available_places > 0
  `;

  await pool.query(query, [sessionId]);
};

const incrementAvailablePlaces = async (sessionId) => {
  const query = `
    UPDATE sessions
    SET available_places = available_places + 1
    WHERE session_id = $1
  `;

  await pool.query(query, [sessionId]);
};

const deleteSession = async (sessionId) => {
  const query = 'DELETE FROM sessions WHERE session_id = $1';
  const result = await pool.query(query, [sessionId]);
  return result.rowCount > 0;
};

module.exports = {
  getAllSessions,
  getSessionById,
  findByName,
  createSession,
  updateSession,
  deleteSession,
  decrementAvailablePlaces,
  incrementAvailablePlaces,
};
