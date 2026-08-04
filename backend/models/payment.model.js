const { pool } = require('../config/db');

const getAllPayments = async () => {
  const query = `
    SELECT
      p.payment_id,
      p.amount,
      p.payment_method,
      p.transaction_reference,
      p.payment_date,
      p.status,
      r.registration_id,
      u.user_id,
      u.first_name,
      u.last_name,
      u.email,
      s.session_id,
      s.session_name,
      f.formation_id,
      f.title AS formation_title
    FROM payments p
    JOIN registrations r ON p.registration_id = r.registration_id
    JOIN users u ON r.user_id = u.user_id
    JOIN sessions s ON r.session_id = s.session_id
    JOIN formations f ON s.formation_id = f.formation_id
    ORDER BY p.payment_date DESC, p.payment_id DESC
  `;
  const result = await pool.query(query);
  return result.rows;
};

const getPaymentsByUser = async (userId) => {
  const query = `
    SELECT
      p.payment_id,
      p.amount,
      p.payment_method,
      p.transaction_reference,
      p.payment_date,
      p.status,
      r.registration_id,
      u.user_id,
      u.first_name,
      u.last_name,
      u.email,
      s.session_id,
      s.session_name,
      f.formation_id,
      f.title AS formation_title
    FROM payments p
    JOIN registrations r ON p.registration_id = r.registration_id
    JOIN users u ON r.user_id = u.user_id
    JOIN sessions s ON r.session_id = s.session_id
    JOIN formations f ON s.formation_id = f.formation_id
    WHERE u.user_id = $1
    ORDER BY p.payment_date DESC, p.payment_id DESC
  `;
  const result = await pool.query(query, [userId]);
  return result.rows;
};

const getPaymentById = async (paymentId) => {
  const query = `
    SELECT
      p.payment_id,
      p.amount,
      p.payment_method,
      p.transaction_reference,
      p.payment_date,
      p.status,
      r.registration_id,
      u.user_id,
      u.first_name,
      u.last_name,
      u.email,
      s.session_id,
      s.session_name,
      f.formation_id,
      f.title AS formation_title
    FROM payments p
    JOIN registrations r ON p.registration_id = r.registration_id
    JOIN users u ON r.user_id = u.user_id
    JOIN sessions s ON r.session_id = s.session_id
    JOIN formations f ON s.formation_id = f.formation_id
    WHERE p.payment_id = $1
    LIMIT 1
  `;
  const result = await pool.query(query, [paymentId]);
  return result.rows[0] || null;
};

const createPayment = async (data) => {
  const query = `
    INSERT INTO payments (
      registration_id,
      amount,
      payment_method,
      transaction_reference,
      status
    ) VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `;
  const values = [
    data.registration_id,
    data.amount,
    data.payment_method,
    data.transaction_reference || null,
    data.status || 'En attente',
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

const updatePayment = async (paymentId, data) => {
  const fields = [];
  const values = [];

  if (data.amount !== undefined) {
    fields.push(`amount = $${fields.length + 1}`);
    values.push(data.amount);
  }

  if (data.payment_method !== undefined) {
    fields.push(`payment_method = $${fields.length + 1}`);
    values.push(data.payment_method);
  }

  if (data.transaction_reference !== undefined) {
    fields.push(`transaction_reference = $${fields.length + 1}`);
    values.push(data.transaction_reference);
  }

  if (data.status !== undefined) {
    fields.push(`status = $${fields.length + 1}`);
    values.push(data.status || 'En attente');
  }

  fields.push('updated_at = CURRENT_TIMESTAMP');
  values.push(paymentId);

  const query = `
    UPDATE payments
    SET ${fields.join(', ')}
    WHERE payment_id = $${values.length}
    RETURNING *
  `;

  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

const deletePayment = async (paymentId) => {
  const query = 'DELETE FROM payments WHERE payment_id = $1';
  const result = await pool.query(query, [paymentId]);
  return result.rowCount > 0;
};

const getPaymentsByRegistrationId = async (registrationId) => {
  const query = `
    SELECT
      p.payment_id,
      p.amount,
      p.payment_method,
      p.transaction_reference,
      p.payment_date,
      p.status,
      r.registration_id,
      r.user_id,
      s.session_id,
      s.session_name,
      f.formation_id,
      f.title AS formation_title
    FROM payments p
    JOIN registrations r ON p.registration_id = r.registration_id
    JOIN sessions s ON r.session_id = s.session_id
    JOIN formations f ON s.formation_id = f.formation_id
    WHERE p.registration_id = $1
    ORDER BY p.payment_date DESC, p.payment_id DESC
  `;

  const result = await pool.query(query, [registrationId]);
  return result.rows;
};

const findByRegistrationId = async (registrationId) => {
  const query = `
    SELECT *
    FROM payments
    WHERE registration_id = $1
    LIMIT 1
  `;

  const result = await pool.query(query, [registrationId]);
  return result.rows[0] || null;
};

module.exports = {
  getAllPayments,
  getPaymentsByUser,
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
  getPaymentsByRegistrationId,
  findByRegistrationId,
};
