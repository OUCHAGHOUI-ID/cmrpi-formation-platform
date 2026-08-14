const { pool } = require('../config/db');

// =====================================================
// GET TOUS LES TÉMOIGNAGES
// =====================================================

exports.getAllTemoignages = async () => {
  const result = await pool.query(`
    SELECT
      temoignage_id,
      user_id,
      message,
      rating,
      image,
      status,
      created_at,
      updated_at
    FROM temoignages
    ORDER BY created_at DESC
  `);

  return result.rows;
};

// =====================================================
// GET UN TÉMOIGNAGE PAR ID
// =====================================================

exports.getTemoignageById = async (temoignageId) => {
  const result = await pool.query(
    `
    SELECT
      temoignage_id,
      user_id,
      message,
      rating,
      image,
      status,
      created_at,
      updated_at
    FROM temoignages
    WHERE temoignage_id = $1
    `,
    [temoignageId]
  );

  return result.rows[0] || null;
};

// =====================================================
// CRÉER UN TÉMOIGNAGE
// =====================================================

exports.createTemoignage = async (data) => {
  const { user_id, message, rating, image, status } = data;

  const result = await pool.query(
    `
    INSERT INTO temoignages (
      user_id,
      message,
      rating,
      image,
      status
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING
      temoignage_id,
      user_id,
      message,
      rating,
      image,
      status,
      created_at,
      updated_at
    `,
    [
      user_id,
      message,
      rating,
      image || null,
      status || 'En attente',
    ]
  );

  return result.rows[0];
};

// =====================================================
// MODIFIER UN TÉMOIGNAGE
// =====================================================

exports.updateTemoignage = async (temoignageId, data) => {
  const { message, rating, image, status } = data;

  const result = await pool.query(
    `
    UPDATE temoignages
    SET
      message = $1,
      rating = $2,
      image = $3,
      status = $4,
      updated_at = CURRENT_TIMESTAMP
    WHERE temoignage_id = $5
    RETURNING
      temoignage_id,
      user_id,
      message,
      rating,
      image,
      status,
      created_at,
      updated_at
    `,
    [
      message || null,
      rating || null,
      image || null,
      status || null,
      temoignageId,
    ]
  );

  return result.rows[0] || null;
};

// =====================================================
// SUPPRIMER UN TÉMOIGNAGE
// =====================================================

exports.deleteTemoignage = async (temoignageId) => {
  const result = await pool.query(
    `
    DELETE FROM temoignages
    WHERE temoignage_id = $1
    RETURNING temoignage_id
    `,
    [temoignageId]
  );

  return result.rows[0] || null;
};
