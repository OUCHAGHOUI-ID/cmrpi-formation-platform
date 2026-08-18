const { pool } = require('../config/db');

// =====================================================
// GET TOUS LES TÉMOIGNAGES
// =====================================================

exports.getAllTemoignages = async () => {
  const result = await pool.query(`
    SELECT
      t.temoignage_id,
      t.user_id,
      t.message,
      t.rating,
      t.image,
      t.status,
      t.created_at,
      t.updated_at,
      u.first_name,
      u.last_name,
      u.profile_image AS author_image,
      COALESCE(
        NULLIF(TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))), ''),
        'Apprenant'
      ) AS author_name
    FROM temoignages t
    LEFT JOIN users u ON u.user_id = t.user_id
    ORDER BY t.created_at DESC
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
      t.temoignage_id,
      t.user_id,
      t.message,
      t.rating,
      t.image,
      t.status,
      t.created_at,
      t.updated_at,
      u.first_name,
      u.last_name,
      u.profile_image AS author_image,
      COALESCE(
        NULLIF(TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))), ''),
        'Apprenant'
      ) AS author_name
    FROM temoignages t
    LEFT JOIN users u ON u.user_id = t.user_id
    WHERE t.temoignage_id = $1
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
// GET LES TÉMOIGNAGES D'UN UTILISATEUR
// =====================================================

exports.getTemoignagesByUserId = async (userId) => {
  const result = await pool.query(`
    SELECT
      t.temoignage_id,
      t.user_id,
      t.message,
      t.rating,
      t.image,
      t.status,
      t.created_at,
      t.updated_at,
      u.first_name,
      u.last_name,
      u.profile_image AS author_image,
      COALESCE(
        NULLIF(TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))), ''),
        'Apprenant'
      ) AS author_name
    FROM temoignages t
    LEFT JOIN users u ON u.user_id = t.user_id
    WHERE t.user_id = $1
    ORDER BY t.created_at DESC
  `, [userId]);

  return result.rows;
};

// =====================================================
// GET LES TÉMOIGNAGES PUBLIÉS
// =====================================================

exports.getPublishedTemoignages = async () => {
  const result = await pool.query(`
    SELECT
      t.temoignage_id,
      t.message,
      t.rating,
      t.image,
      t.created_at,
      t.user_id,
      u.first_name,
      u.last_name,
      u.profile_image AS author_image,
      COALESCE(
        NULLIF(TRIM(CONCAT(COALESCE(u.first_name, ''), ' ', COALESCE(u.last_name, ''))), ''),
        'Apprenant'
      ) AS author_name
    FROM temoignages t
    LEFT JOIN users u ON u.user_id = t.user_id
    WHERE t.status = 'Publié'
    ORDER BY t.created_at DESC
  `);

  return result.rows;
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
