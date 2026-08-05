const { pool } = require('../config/db');

const getAllNotifications = async () => {
  const query = `
    SELECT
      n.*,
      json_build_object(
        'user_id', u.user_id,
        'first_name', u.first_name,
        'last_name', u.last_name,
        'email', u.email
      ) AS user
    FROM notifications n
    LEFT JOIN users u ON n.user_id = u.user_id
    ORDER BY n.notification_id
  `;
  const result = await pool.query(query);
  return result.rows;
};

const getNotificationById = async (notificationId) => {
  const query = `
    SELECT
      n.*,
      json_build_object(
        'user_id', u.user_id,
        'first_name', u.first_name,
        'last_name', u.last_name,
        'email', u.email
      ) AS user
    FROM notifications n
    LEFT JOIN users u ON n.user_id = u.user_id
    WHERE n.notification_id = $1
    LIMIT 1
  `;
  const result = await pool.query(query, [notificationId]);
  return result.rows[0] || null;
};

const getNotificationsByUser = async (userId) => {
  const query = `
    SELECT
      n.*,
      json_build_object(
        'user_id', u.user_id,
        'first_name', u.first_name,
        'last_name', u.last_name,
        'email', u.email
      ) AS user
    FROM notifications n
    LEFT JOIN users u ON n.user_id = u.user_id
    WHERE n.user_id = $1
    ORDER BY n.notification_id
  `;
  const result = await pool.query(query, [userId]);
  return result.rows;
};

const createNotification = async (data) => {
  const query = `
    INSERT INTO notifications (
      user_id,
      title,
      message,
      is_read
    ) VALUES ($1, $2, $3, $4)
    RETURNING *
  `;
  const values = [
    data.user_id,
    data.title,
    data.message,
    data.is_read ?? false,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

const updateNotification = async (notificationId, data) => {
  const fields = [];
  const values = [];

  if (data.title !== undefined) {
    values.push(data.title);
    fields.push(`title = $${values.length}`);
  }
  if (data.message !== undefined) {
    values.push(data.message);
    fields.push(`message = $${values.length}`);
  }
  if (data.is_read !== undefined) {
    values.push(data.is_read);
    fields.push(`is_read = $${values.length}`);
  }

  if (fields.length === 0) {
    return await getNotificationById(notificationId);
  }

  values.push(notificationId);
  const query = `
    UPDATE notifications
    SET
      ${fields.join(', ')},
      updated_at = CURRENT_TIMESTAMP
    WHERE notification_id = $${values.length}
    RETURNING *
  `;

  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

const deleteNotification = async (notificationId) => {
  const query = 'DELETE FROM notifications WHERE notification_id = $1';
  const result = await pool.query(query, [notificationId]);
  return result.rowCount > 0;
};

module.exports = {
  getAllNotifications,
  getNotificationById,
  getNotificationsByUser,
  createNotification,
  updateNotification,
  deleteNotification,
};
