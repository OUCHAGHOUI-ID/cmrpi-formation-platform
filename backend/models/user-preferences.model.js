const { pool } = require('../config/db');

const preferenceFields = [
  'notification_email',
  'notification_sms',
  'notification_push',
];

const getOrCreateByUserId = async (userId) => {
  await pool.query(
    `
      INSERT INTO user_preferences (
        user_id,
        notification_email,
        notification_sms,
        notification_push
      )
      VALUES ($1, TRUE, FALSE, TRUE)
      ON CONFLICT (user_id) DO NOTHING
    `,
    [userId]
  );

  const result = await pool.query(
    `
      SELECT
        notification_email,
        notification_sms,
        notification_push
      FROM user_preferences
      WHERE user_id = $1
      LIMIT 1
    `,
    [userId]
  );

  return result.rows[0] || null;
};

const updateByUserId = async (userId, preferences) => {
  const values = [
    userId,
    preferences.notification_email ?? true,
    preferences.notification_sms ?? false,
    preferences.notification_push ?? true,
  ];

  const updates = [];

  preferenceFields.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(preferences, field)) {
      updates.push(`${field} = $${preferenceFields.indexOf(field) + 2}`);
    }
  });

  const query = `
    INSERT INTO user_preferences (
      user_id,
      notification_email,
      notification_sms,
      notification_push
    )
    VALUES ($1, $2, $3, $4)
    ON CONFLICT (user_id) DO UPDATE
    SET ${updates.join(', ')},
        updated_at = CURRENT_TIMESTAMP
    RETURNING
      notification_email,
      notification_sms,
      notification_push
  `;

  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

module.exports = {
  getOrCreateByUserId,
  updateByUserId,
};