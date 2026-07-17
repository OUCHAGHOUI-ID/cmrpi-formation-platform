const { pool } = require('../config/db');

const getAllPayments = async () => {
  const query = 'SELECT * FROM payments ORDER BY payment_id';
  const result = await pool.query(query);
  return result.rows;
};

const getPaymentById = async (paymentId) => {
  const query = 'SELECT * FROM payments WHERE payment_id = $1 LIMIT 1';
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
  const query = `
    UPDATE payments
    SET
      status = $1,
      updated_at = CURRENT_TIMESTAMP
    WHERE payment_id = $2
    RETURNING *
  `;
  const values = [data.status || 'En attente', paymentId];

  const result = await pool.query(query, values);
  return result.rows[0] || null;
};

const deletePayment = async (paymentId) => {
  const query = 'DELETE FROM payments WHERE payment_id = $1';
  const result = await pool.query(query, [paymentId]);
  return result.rowCount > 0;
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
  getPaymentById,
  createPayment,
  updatePayment,
  deletePayment,
  findByRegistrationId,
};
