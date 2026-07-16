const { pool } = require("../config/db");

/**
 * Récupérer toutes les formations
 */
const getAllFormations = async () => {
  const query = `
    SELECT
      f.*,
      c.category_name
    FROM formations f
    INNER JOIN categories c
      ON f.category_id = c.category_id
    ORDER BY f.formation_id ASC
  `;

  const result = await pool.query(query);
  return result.rows;
};

/**
 * Récupérer une formation par ID
 */
const getFormationById = async (formationId) => {
  const query = `
    SELECT
      f.*,
      c.category_name
    FROM formations f
    INNER JOIN categories c
      ON f.category_id = c.category_id
    WHERE f.formation_id = $1
    LIMIT 1
  `;

  const result = await pool.query(query, [formationId]);

  return result.rows[0] || null;
};

/**
 * Vérifier si une formation existe par titre
 */
const findByTitle = async (title) => {
  const query = `
    SELECT *
    FROM formations
    WHERE LOWER(title) = LOWER($1)
    LIMIT 1
  `;

  const result = await pool.query(query, [title]);

  return result.rows[0] || null;
};

/**
 * Ajouter une formation
 */
const createFormation = async (data) => {
  const query = `
    INSERT INTO formations
    (
      category_id,
      title,
      description,
      objectives,
      duration,
      price,
      level,
      capacity,
      image,
      start_date,
      end_date,
      status
    )
    VALUES
    (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12
    )
    RETURNING *
  `;

  const values = [
    data.category_id,
    data.title,
    data.description,
    data.objectives || null,
    data.duration,
    data.price || 0,
    data.level || null,
    data.capacity || 0,
    data.image || null,
    data.start_date,
    data.end_date,
    data.status || "Disponible",
  ];

  const result = await pool.query(query, values);

  return result.rows[0];
};

/**
 * Modifier une formation
 */
const updateFormation = async (formationId, data) => {
  const query = `
    UPDATE formations
    SET
      category_id=$1,
      title=$2,
      description=$3,
      objectives=$4,
      duration=$5,
      price=$6,
      level=$7,
      capacity=$8,
      image=$9,
      start_date=$10,
      end_date=$11,
      status=$12,
      updated_at=CURRENT_TIMESTAMP
    WHERE formation_id=$13
    RETURNING *
  `;

  const values = [
    data.category_id,
    data.title,
    data.description,
    data.objectives || null,
    data.duration,
    data.price || 0,
    data.level || null,
    data.capacity || 0,
    data.image || null,
    data.start_date,
    data.end_date,
    data.status || "Disponible",
    formationId,
  ];

  const result = await pool.query(query, values);

  return result.rows[0] || null;
};

/**
 * Supprimer une formation
 */
const deleteFormation = async (formationId) => {
  const query = `
    DELETE FROM formations
    WHERE formation_id = $1
  `;

  const result = await pool.query(query, [formationId]);

  return result.rowCount > 0;
};

module.exports = {
  getAllFormations,
  getFormationById,
  findByTitle,
  createFormation,
  updateFormation,
  deleteFormation,
};
