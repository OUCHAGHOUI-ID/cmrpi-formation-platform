const { pool } = require('../config/db');

const getAllCategories = async () => {
  const query = 'SELECT * FROM categories ORDER BY category_id';
  const result = await pool.query(query);
  return result.rows;
};

const getCategoryById = async (categoryId) => {
  const query = 'SELECT * FROM categories WHERE category_id = $1 LIMIT 1';
  const result = await pool.query(query, [categoryId]);
  return result.rows[0] || null;
};

const createCategory = async (data) => {
  const query = 'INSERT INTO categories (category_name, description) VALUES ($1, $2) RETURNING *';
  const values = [data.category_name, data.description || null];
  const result = await pool.query(query, values);
  return result.rows[0];
};

const updateCategory = async (categoryId, data) => {
  const query = `UPDATE categories SET category_name = $1, description = $2, updated_at = CURRENT_TIMESTAMP WHERE category_id = $3 RETURNING *`;
  const values = [data.category_name, data.description || null, categoryId];
  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

const deleteCategory = async (categoryId) => {
  const query = 'DELETE FROM categories WHERE category_id = $1';
  const result = await pool.query(query, [categoryId]);
  return result.rowCount > 0;
};

const findByName = async (categoryName) => {
  const query = `
    SELECT *
    FROM categories
    WHERE LOWER(category_name) = LOWER($1)
    LIMIT 1
  `;

  const result = await pool.query(query, [categoryName]);

  return result.rows[0] || null;
};

module.exports = {
  getAllCategories,
  getCategoryById,
  findByName,
  createCategory,
  updateCategory,
  deleteCategory,
};
