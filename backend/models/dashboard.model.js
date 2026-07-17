const { pool } = require('../config/db');

const getCounts = async () => {
  const query = `
    SELECT
      (SELECT COUNT(*) FROM users) AS users_count,
      (SELECT COUNT(*) FROM formations) AS formations_count,
      (SELECT COUNT(*) FROM sessions) AS sessions_count,
      (SELECT COUNT(*) FROM registrations) AS registrations_count,
      (SELECT COUNT(*) FROM payments) AS payments_count,
      (SELECT COUNT(*) FROM certificates) AS certificates_count
  `;

  const result = await pool.query(query);
  return result.rows[0] || null;
};

const getMyCounts = async (userId) => {
  const query = `
    SELECT
      (SELECT COUNT(*) FROM registrations WHERE user_id = $1) AS registrations_count,
      (SELECT COUNT(*) FROM payments p
         INNER JOIN registrations r ON p.registration_id = r.registration_id
         WHERE r.user_id = $1) AS payments_count,
      (SELECT COUNT(*) FROM certificates c
         INNER JOIN registrations r ON c.registration_id = r.registration_id
         WHERE r.user_id = $1) AS certificates_count,
      (SELECT COUNT(*) FROM sessions s
         INNER JOIN registrations r ON s.session_id = r.session_id
         WHERE r.user_id = $1 AND s.start_date > NOW()) AS upcoming_sessions_count
  `;

  const result = await pool.query(query, [userId]);
  return result.rows[0] || null;
};

module.exports = {
  getCounts,
  getMyCounts,
};
