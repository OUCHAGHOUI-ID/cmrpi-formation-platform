const { pool } = require('../config/db');

const getAllParametres = async () => {
  const result = await pool.query('SELECT * FROM parametres ORDER BY id');
  return result.rows;
};

const getParametreById = async (parametreId) => {
  const result = await pool.query(
    'SELECT * FROM parametres WHERE id = $1 LIMIT 1',
    [parametreId]
  );
  return result.rows[0] || null;
};

const createParametre = async (data) => {
  const query = `
    INSERT INTO parametres (
      nom_organisation, site_web, email_contact, telephone, adresse,
      facebook, linkedin, twitter, youtube
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *
  `;
  const values = [
    data.nom_organisation,
    data.site_web || null,
    data.email_contact || null,
    data.telephone || null,
    data.adresse || null,
    data.facebook || null,
    data.linkedin || null,
    data.twitter || null,
    data.youtube || null,
  ];
  const result = await pool.query(query, values);
  return result.rows[0];
};

const updateParametre = async (parametreId, data) => {
  const query = `
    UPDATE parametres
    SET nom_organisation = $1,
        site_web = $2,
        email_contact = $3,
        telephone = $4,
        adresse = $5,
        facebook = $6,
        linkedin = $7,
        twitter = $8,
        youtube = $9,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = $10
    RETURNING *
  `;
  const values = [
    data.nom_organisation,
    data.site_web || null,
    data.email_contact || null,
    data.telephone || null,
    data.adresse || null,
    data.facebook || null,
    data.linkedin || null,
    data.twitter || null,
    data.youtube || null,
    parametreId,
  ];
  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

const deleteParametre = async (parametreId) => {
  const result = await pool.query(
    'DELETE FROM parametres WHERE id = $1',
    [parametreId]
  );
  return result.rowCount > 0;
};

module.exports = {
  getAllParametres,
  getParametreById,
  createParametre,
  updateParametre,
  deleteParametre,
};