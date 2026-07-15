const { pool } = require('../config/db');

const findByEmail = async (email) => {
  const query = 'SELECT * FROM users WHERE email = $1 LIMIT 1';
  const result = await pool.query(query, [email]);
  return result.rows[0] || null;
};

const findById = async (userId) => {
  const query = 'SELECT * FROM users WHERE user_id = $1 LIMIT 1';
  const result = await pool.query(query, [userId]);
  return result.rows[0] || null;
};

const findByIdWithRole = async (userId) => {
  const query = `
    SELECT
      u.user_id,
      u.first_name,
      u.last_name,
      u.email,
      u.phone,
      u.address,
      u.profile_image,
      u.is_active,
      u.created_at,
      u.updated_at,
      r.role_name
    FROM users u
    INNER JOIN roles r
      ON u.role_id = r.role_id
    WHERE u.user_id = $1
  `;

  const result = await pool.query(query, [userId]);

  return result.rows[0] || null;
};

const createUser = async (userData) => {
  const query = `INSERT INTO users (
    role_id,
    first_name,
    last_name,
    email,
    password,
    phone,
    address,
    profile_image,
    is_active
  ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
  RETURNING *`;

  const values = [
    userData.role_id,
    userData.first_name,
    userData.last_name,
    userData.email,
    userData.password,
    userData.phone || null,
    userData.address || null,
    userData.profile_image || null,
    userData.is_active ?? true,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

module.exports = {
  findByEmail,
  findById,
  findByIdWithRole,
  createUser,
};
