const { pool } = require('../config/db');

const bankTransferColumns = `
  b.id,
  b.registration_id,
  b.user_id,
  b.amount,
  b.currency,
  b.status,
  b.reference,
  b.proof_file,
  b.admin_note,
  b.validated_by,
  b.validated_at,
  b.created_at,
  b.updated_at
`;

const bankTransferReturnColumns = `
  id,
  registration_id,
  user_id,
  amount,
  currency,
  status,
  reference,
  proof_file,
  admin_note,
  validated_by,
  validated_at,
  created_at,
  updated_at
`;

const createBankTransferPayment = async (data) => {
  const query = `
    INSERT INTO bank_transfer_payments (
      registration_id,
      user_id,
      amount,
      currency,
      status,
      reference,
      proof_file
    ) VALUES ($1, $2, $3, $4, 'PENDING', $5, $6)
    RETURNING ${bankTransferReturnColumns}
  `;

  const values = [
    data.registration_id,
    data.user_id,
    data.amount,
    data.currency,
    data.reference,
    data.proof_file || null,
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

const getBankTransferById = async (id) => {
  const query = `
    SELECT ${bankTransferColumns}
    FROM bank_transfer_payments b
    WHERE b.id = $1
    LIMIT 1
  `;
  const result = await pool.query(query, [id]);
  return result.rows[0] || null;
};

const getBankTransfersByUserId = async (userId) => {
  const query = `
    SELECT ${bankTransferColumns}
    FROM bank_transfer_payments b
    WHERE b.user_id = $1
    ORDER BY b.created_at DESC, b.id DESC
  `;
  const result = await pool.query(query, [userId]);
  return result.rows;
};

const getAllBankTransfers = async () => {
  const query = `
    SELECT ${bankTransferColumns},
      u.first_name,
      u.last_name,
      u.email
    FROM bank_transfer_payments b
    INNER JOIN users u ON u.user_id = b.user_id
    ORDER BY b.created_at DESC, b.id DESC
  `;
  const result = await pool.query(query);
  return result.rows;
};

const updateBankTransferStatus = async (id, data) => {
  const query = `
    UPDATE bank_transfer_payments
    SET
      status = $1,
      validated_by = $2,
      validated_at = CURRENT_TIMESTAMP,
      admin_note = COALESCE($3, admin_note),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $4 AND status = 'PENDING'
    RETURNING ${bankTransferReturnColumns}
  `;
  const result = await pool.query(query, [
    data.status,
    data.validated_by,
    data.admin_note || null,
    id,
  ]);
  return result.rows[0] || null;
};

module.exports = {
  createBankTransferPayment,
  getBankTransferById,
  getBankTransfersByUserId,
  getAllBankTransfers,
  updateBankTransferStatus,
};
