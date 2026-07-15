const { pool } = require('../config/db');

const findByName = async (name) => {
  const query = 'SELECT * FROM roles WHERE role_name = $1 LIMIT 1';
  const result = await pool.query(query, [name]);
  return result.rows[0] || null;
};

const findById = async (roleId) => {
  const query = 'SELECT * FROM roles WHERE role_id = $1 LIMIT 1';
  const result = await pool.query(query, [roleId]);
  return result.rows[0] || null;
};

module.exports = {
  findByName,
  findById,
};
