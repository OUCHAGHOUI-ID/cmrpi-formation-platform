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

const getMonthlyRegistrations = async () => {
  const query = `
    SELECT
      TO_CHAR(months.month, 'YYYY-MM') AS month,
      TO_CHAR(months.month, 'MM') AS month_number,
      TO_CHAR(months.month, 'Mon') AS month_label,
      COALESCE(reg.count, 0) AS registrations_count
    FROM generate_series(
      DATE_TRUNC('month', NOW()) - INTERVAL '5 months',
      DATE_TRUNC('month', NOW()),
      INTERVAL '1 month'
    ) AS months(month)
    LEFT JOIN (
      SELECT
        DATE_TRUNC('month', registration_date) AS month,
        COUNT(*) AS count
      FROM registrations
      WHERE registration_date >= DATE_TRUNC('month', NOW()) - INTERVAL '5 months'
      GROUP BY 1
    ) AS reg ON reg.month = months.month
    ORDER BY months.month;
  `;

  const result = await pool.query(query);
  return result.rows || [];
};

const getMonthlyPayments = async () => {
  const query = `
    SELECT
      TO_CHAR(months.month, 'YYYY-MM') AS month,
      TO_CHAR(months.month, 'MM') AS month_number,
      TO_CHAR(months.month, 'Mon') AS month_label,
      COALESCE(pay.sum_amount, 0) AS total_amount
    FROM generate_series(
      DATE_TRUNC('month', NOW()) - INTERVAL '5 months',
      DATE_TRUNC('month', NOW()),
      INTERVAL '1 month'
    ) AS months(month)
    LEFT JOIN (
      SELECT
        DATE_TRUNC('month', payment_date) AS month,
        SUM(amount) AS sum_amount
      FROM payments
      WHERE payment_date >= DATE_TRUNC('month', NOW()) - INTERVAL '5 months'
      GROUP BY 1
    ) AS pay ON pay.month = months.month
    ORDER BY months.month;
  `;

  const result = await pool.query(query);
  return result.rows || [];
};

const getFormationCountsByCategory = async () => {
  const query = `
    SELECT
      c.category_name,
      COUNT(f.formation_id) AS formation_count
    FROM categories c
    LEFT JOIN formations f ON f.category_id = c.category_id
    GROUP BY c.category_name
    ORDER BY formation_count DESC, c.category_name;
  `;

  const result = await pool.query(query);
  return result.rows || [];
};

const getUpcomingSessions = async () => {
  const query = `
    SELECT
      s.session_id,
      f.title AS formation_title,
      f.description AS formation_description,
      s.session_name,
      s.start_date,
      s.end_date,
      s.max_places,
      COALESCE(s.available_places, s.max_places) AS available_places,
      s.status
    FROM sessions s
    LEFT JOIN formations f ON f.formation_id = s.formation_id
    WHERE DATE(s.start_date) >= CURRENT_DATE
    ORDER BY s.start_date ASC
    LIMIT 6;
  `;

  const result = await pool.query(query);
  return result.rows || [];
};

const getMyUpcomingSessions = async (userId) => {
  const query = `
    SELECT
      f.title AS formation_title,
      f.description AS formation_description,
      s.session_id,
      s.session_name,
      s.start_date,
      s.end_date,
      s.max_places,
      COALESCE(s.available_places, s.max_places) AS available_places,
      s.status
    FROM registrations r
    INNER JOIN sessions s ON r.session_id = s.session_id
    LEFT JOIN formations f ON s.formation_id = f.formation_id
    WHERE r.user_id = $1
      AND DATE(s.start_date) >= CURRENT_DATE
    ORDER BY s.start_date ASC
    LIMIT 10;
  `;

  const result = await pool.query(query, [userId]);
  return result.rows || [];
};

const getMyPaymentsTotal = async (userId) => {
  const query = `
    SELECT COALESCE(SUM(p.amount), 0) AS total_amount
    FROM payments p
    INNER JOIN registrations r ON p.registration_id = r.registration_id
    WHERE r.user_id = $1
  `;
  const result = await pool.query(query, [userId]);
  return result.rows[0] || { total_amount: 0 };
};

const getMyRecentActivities = async (userId, limit = 10) => {
  const query = `
    SELECT * FROM (
      SELECT
        'registration' AS type,
        r.registration_date AS date,
        f.title AS formation_title,
        s.session_name AS session_name,
        NULL::numeric AS amount,
        r.registration_id AS ref_id
      FROM registrations r
      INNER JOIN sessions s ON r.session_id = s.session_id
      LEFT JOIN formations f ON s.formation_id = f.formation_id
      WHERE r.user_id = $1

      UNION ALL

      SELECT
        'payment' AS type,
        p.payment_date AS date,
        f.title AS formation_title,
        s.session_name AS session_name,
        p.amount AS amount,
        p.payment_id AS ref_id
      FROM payments p
      INNER JOIN registrations r ON p.registration_id = r.registration_id
      INNER JOIN sessions s ON r.session_id = s.session_id
      LEFT JOIN formations f ON s.formation_id = f.formation_id
      WHERE r.user_id = $1

      UNION ALL

      SELECT
        'certificate' AS type,
        c.issue_date AS date,
        f.title AS formation_title,
        s.session_name AS session_name,
        NULL::numeric AS amount,
        c.certificate_id AS ref_id
      FROM certificates c
      INNER JOIN registrations r ON c.registration_id = r.registration_id
      INNER JOIN sessions s ON r.session_id = s.session_id
      LEFT JOIN formations f ON s.formation_id = f.formation_id
      WHERE r.user_id = $1
    ) t
    ORDER BY date DESC NULLS LAST
    LIMIT $2;
  `;

  const result = await pool.query(query, [userId, limit]);
  return result.rows || [];
};

module.exports = {
  getCounts,
  getMyCounts,
  getMonthlyRegistrations,
  getMonthlyPayments,
  getFormationCountsByCategory,
  getUpcomingSessions,
  getMyUpcomingSessions,
  getMyPaymentsTotal,
  getMyRecentActivities,
};
