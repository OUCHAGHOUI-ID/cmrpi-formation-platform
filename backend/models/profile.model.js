const { pool } = require('../config/db');

const getProfileByUserId = async (userId) => {
  const query = `
    SELECT
      user_id,
      role_id,
      first_name,
      last_name,
      email,
      phone,
      address,
      profile_image,
      is_active,
      created_at,
      updated_at
    FROM users
    WHERE user_id = $1
    LIMIT 1
  `;

  const result = await pool.query(query, [userId]);
  return result.rows[0] || null;
};

const getProfileWithPasswordByUserId = async (userId) => {
  const query = `
    SELECT
      user_id,
      role_id,
      first_name,
      last_name,
      email,
      password,
      phone,
      address,
      profile_image,
      is_active,
      created_at,
      updated_at
    FROM users
    WHERE user_id = $1
    LIMIT 1
  `;

  const result = await pool.query(query, [userId]);
  return result.rows[0] || null;
};

const updateProfile = async (userId, profileData) => {
  const query = `
    UPDATE users
    SET first_name = COALESCE($1, first_name),
        last_name = COALESCE($2, last_name),
        phone = COALESCE($3, phone),
        address = COALESCE($4, address),
        profile_image = COALESCE($5, profile_image),
        updated_at = NOW()
    WHERE user_id = $6
    RETURNING
      user_id,
      role_id,
      first_name,
      last_name,
      email,
      phone,
      address,
      profile_image,
      is_active,
      created_at,
      updated_at
  `;

  const values = [
    profileData.first_name ?? null,
    profileData.last_name ?? null,
    profileData.phone ?? null,
    profileData.address ?? null,
    profileData.profile_image ?? null,
    userId,
  ];

  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

const updatePassword = async (userId, password) => {
  const query = `
    UPDATE users
    SET password = $1,
        updated_at = NOW()
    WHERE user_id = $2
    RETURNING user_id
  `;

  const result = await pool.query(query, [password, userId]);
  return result.rows[0] || null;
};

module.exports = {
  getProfileByUserId,
  getProfileWithPasswordByUserId,
  updateProfile,
  updatePassword,
};
