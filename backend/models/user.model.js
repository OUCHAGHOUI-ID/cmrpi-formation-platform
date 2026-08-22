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

const updateProfile = async (userId, userData) => {
  const query = `
    UPDATE users
    SET first_name = COALESCE($1, first_name),
        last_name = COALESCE($2, last_name),
        email = COALESCE($3, email),
        phone = COALESCE($4, phone),
        address = COALESCE($5, address),
        updated_at = NOW()
    WHERE user_id = $6
    RETURNING user_id, first_name, last_name, email, phone, address, profile_image, is_active, created_at, updated_at
  `;
  const values = [
    userData.first_name ?? null,
    userData.last_name ?? null,
    userData.email ?? null,
    userData.phone ?? null,
    userData.address ?? null,
    userId,
  ];
  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

const updatePassword = async (userId, password) => {
  const query = `
    UPDATE users
    SET password = $1, updated_at = NOW()
    WHERE user_id = $2
    RETURNING user_id
  `;
  const result = await pool.query(query, [password, userId]);
  return result.rows[0] || null;
};

const getAllUsers = async () => {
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
    LEFT JOIN roles r ON u.role_id = r.role_id
    ORDER BY u.created_at DESC
  `;
  const result = await pool.query(query);
  return result.rows;
};

const getUserById = async (userId) => {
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
    LEFT JOIN roles r ON u.role_id = r.role_id
    WHERE u.user_id = $1
    LIMIT 1
  `;
  const result = await pool.query(query, [userId]);
  return result.rows[0] || null;
};

const updateUser = async (userId, userData) => {
  const query = `
    UPDATE users
    SET first_name = COALESCE($1, first_name),
        last_name = COALESCE($2, last_name),
        email = COALESCE($3, email),
        password = COALESCE($4, password),
        phone = COALESCE($5, phone),
        address = COALESCE($6, address),
        profile_image = COALESCE($7, profile_image),
        is_active = COALESCE($8, is_active),
        role_id = COALESCE($9, role_id),
        updated_at = NOW()
    WHERE user_id = $10
    RETURNING *
  `;
  const values = [
    userData.first_name ?? null,
    userData.last_name ?? null,
    userData.email ?? null,
    userData.password ?? null,
    userData.phone ?? null,
    userData.address ?? null,
    userData.profile_image ?? null,
    userData.is_active ?? null,
    userData.role_id ?? null,
    userId,
  ];
  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

const deleteUser = async (userId) => {
  const query = 'DELETE FROM users WHERE user_id = $1 RETURNING user_id';
  const result = await pool.query(query, [userId]);
  return result.rows[0] || null;
};

const deactivateUser = async (userId) => {
  const query = `
    UPDATE users
    SET
      is_active = false,
      updated_at = CURRENT_TIMESTAMP
    WHERE user_id = $1
    RETURNING user_id, is_active
  `;
  const result = await pool.query(query, [userId]);
  return result.rows[0] || null;
};

const getUsersByRoleName = async (roleName) => {
  const query = `
    SELECT
      u.user_id,
      u.first_name,
      u.last_name,
      u.email
    FROM users u
    INNER JOIN roles r ON u.role_id = r.role_id
    WHERE r.role_name = $1
      AND u.is_active = true
  `;

  const result = await pool.query(query, [roleName]);
  return result.rows || [];
};

module.exports = {
  findByEmail,
  findById,
  findByIdWithRole,
  createUser,
  updateProfile,
  updatePassword,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  deactivateUser,
  getUsersByRoleName,
};
