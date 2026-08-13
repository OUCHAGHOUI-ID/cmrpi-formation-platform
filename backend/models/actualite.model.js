const { pool } = require('../config/db');

// =====================================================
// GET TOUTES LES ACTUALITÉS
// =====================================================

exports.getAllActualites = async () => {
  const result = await pool.query(`
    SELECT
      actualite_id,
      title,
      description,
      content,
      image,
      published_at,
      status,
      created_at,
      updated_at
    FROM actualites
    ORDER BY
      published_at DESC NULLS LAST,
      created_at DESC
  `);

  return result.rows;
};

// =====================================================
// GET UNE ACTUALITÉ PAR ID
// =====================================================

exports.getActualiteById = async (actualiteId) => {
  const result = await pool.query(
    `
    SELECT
      actualite_id,
      title,
      description,
      content,
      image,
      published_at,
      status,
      created_at,
      updated_at
    FROM actualites
    WHERE actualite_id = $1
    `,
    [actualiteId]
  );

  return result.rows[0] || null;
};

// =====================================================
// CRÉER UNE ACTUALITÉ
// =====================================================

exports.createActualite = async (data) => {
  const {
    title,
    description,
    content,
    image,
    published_at,
    status,
  } = data;

  const result = await pool.query(
    `
    INSERT INTO actualites (
      title,
      description,
      content,
      image,
      published_at,
      status
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING
      actualite_id,
      title,
      description,
      content,
      image,
      published_at,
      status,
      created_at,
      updated_at
    `,
    [
      title,
      description,
      content,
      image || null,
      published_at || null,
      status || 'Brouillon',
    ]
  );

  return result.rows[0];
};

// =====================================================
// MODIFIER UNE ACTUALITÉ
// =====================================================

exports.updateActualite = async (actualiteId, data) => {
  const {
    title,
    description,
    content,
    image,
    published_at,
    status,
  } = data;

  const result = await pool.query(
    `
    UPDATE actualites
    SET
      title = $1,
      description = $2,
      content = $3,
      image = $4,
      published_at = $5,
      status = $6,
      updated_at = CURRENT_TIMESTAMP
    WHERE actualite_id = $7
    RETURNING
      actualite_id,
      title,
      description,
      content,
      image,
      published_at,
      status,
      created_at,
      updated_at
    `,
    [
      title,
      description,
      content,
      image || null,
      published_at || null,
      status,
      actualiteId,
    ]
  );

  return result.rows[0] || null;
};

// =====================================================
// SUPPRIMER UNE ACTUALITÉ
// =====================================================

exports.deleteActualite = async (actualiteId) => {
  const result = await pool.query(
    `
    DELETE FROM actualites
    WHERE actualite_id = $1
    RETURNING actualite_id
    `,
    [actualiteId]
  );

  return result.rows[0] || null;
};