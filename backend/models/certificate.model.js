const { pool } = require('../config/db');

const getAllCertificates = async () => {
  const query = `
    SELECT
      c.certificate_id,
      c.registration_id,
      c.certificate_number,
      c.issue_date,
      c.pdf_url,
      CONCAT(u.first_name, ' ', u.last_name) AS learner_name,
      u.user_id,
      u.email,
      f.title AS formation_title,
      s.session_name,
      s.start_date AS session_start_date,
      s.end_date AS session_end_date,
      r.status AS registration_status,
      (
        SELECT p.status
        FROM payments p
        WHERE p.registration_id = r.registration_id
        ORDER BY p.payment_date DESC, p.payment_id DESC
        LIMIT 1
      ) AS payment_status
    FROM certificates c
    LEFT JOIN registrations r ON c.registration_id = r.registration_id
    LEFT JOIN users u ON r.user_id = u.user_id
    LEFT JOIN sessions s ON r.session_id = s.session_id
    LEFT JOIN formations f ON s.formation_id = f.formation_id
    ORDER BY c.certificate_id
  `;
  const result = await pool.query(query);
  return result.rows;
};

const getCertificateById = async (certificateId) => {
  const query = `
    SELECT
      c.certificate_id,
      c.registration_id,
      c.certificate_number,
      c.issue_date,
      c.pdf_url,
      CONCAT(u.first_name, ' ', u.last_name) AS learner_name,
      u.user_id,
      u.email,
      f.title AS formation_title,
      s.session_name,
      s.start_date AS session_start_date,
      s.end_date AS session_end_date,
      r.status AS registration_status,
      (
        SELECT p.status
        FROM payments p
        WHERE p.registration_id = r.registration_id
        ORDER BY p.payment_date DESC, p.payment_id DESC
        LIMIT 1
      ) AS payment_status
    FROM certificates c
    LEFT JOIN registrations r ON c.registration_id = r.registration_id
    LEFT JOIN users u ON r.user_id = u.user_id
    LEFT JOIN sessions s ON r.session_id = s.session_id
    LEFT JOIN formations f ON s.formation_id = f.formation_id
    WHERE c.certificate_id = $1
    LIMIT 1
  `;
  const result = await pool.query(query, [certificateId]);
  return result.rows[0] || null;
};

const getCertificatesByUser = async (userId) => {
  const query = `
    SELECT
      c.certificate_id,
      c.registration_id,
      c.certificate_number,
      c.issue_date,
      c.pdf_url,
      CONCAT(u.first_name, ' ', u.last_name) AS learner_name,
      u.user_id,
      u.email,
      f.title AS formation_title,
      s.session_name,
      s.start_date AS session_start_date,
      s.end_date AS session_end_date,
      r.status AS registration_status,
      (
        SELECT p.status
        FROM payments p
        WHERE p.registration_id = r.registration_id
        ORDER BY p.payment_date DESC, p.payment_id DESC
        LIMIT 1
      ) AS payment_status
    FROM certificates c
    LEFT JOIN registrations r ON c.registration_id = r.registration_id
    LEFT JOIN users u ON r.user_id = u.user_id
    LEFT JOIN sessions s ON r.session_id = s.session_id
    LEFT JOIN formations f ON s.formation_id = f.formation_id
    WHERE u.user_id = $1
    ORDER BY c.certificate_id
  `;
  const result = await pool.query(query, [userId]);
  return result.rows;
};

const findByRegistrationId = async (registrationId) => {
  const query = `
    SELECT *
    FROM certificates
    WHERE registration_id = $1
    LIMIT 1
  `;
  const result = await pool.query(query, [registrationId]);
  return result.rows[0] || null;
};

const createCertificate = async (data) => {
  const query = `
    INSERT INTO certificates (
      registration_id,
      certificate_number,
      issue_date,
      pdf_url
    ) VALUES ($1, $2, $3, $4)
    RETURNING *
  `;
  const values = [
    data.registration_id,
    data.certificate_number,
    data.issue_date || null,
    data.pdf_url || null,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

const updateCertificate = async (certificateId, data) => {
  const query = `
    UPDATE certificates
    SET
      certificate_number = $1,
      issue_date = $2,
      pdf_url = $3,
      updated_at = CURRENT_TIMESTAMP
    WHERE certificate_id = $4
    RETURNING *
  `;
  const values = [
    data.certificate_number,
    data.issue_date || null,
    data.pdf_url || null,
    certificateId,
  ];

  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

const deleteCertificate = async (certificateId) => {
  const query = 'DELETE FROM certificates WHERE certificate_id = $1';
  const result = await pool.query(query, [certificateId]);
  return result.rowCount > 0;
};

module.exports = {
  getAllCertificates,
  getCertificatesByUser,
  getCertificateById,
  findByRegistrationId,
  createCertificate,
  updateCertificate,
  deleteCertificate,
};
