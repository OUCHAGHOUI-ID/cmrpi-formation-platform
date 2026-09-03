const crypto = require('crypto');

const bankTransferModel = require('../models/bankTransfer.model');
const registrationModel = require('../models/registration.model');
const userModel = require('../models/user.model');

const ALLOWED_CURRENCY = 'MAD';
const PENDING = 'PENDING';
const VALIDATED = 'VALIDATED';
const REJECTED = 'REJECTED';

const createReference = () => {
  const year = new Date().getFullYear();
  const suffix = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}`;
  return `CMRPI-BANK-${year}-${suffix}`;
};

const createBankTransfer = async (data, userId) => {
  const user = await userModel.findById(userId);
  if (!user) {
    const error = new Error('Utilisateur introuvable.');
    error.statusCode = 404;
    throw error;
  }

  const registration = await registrationModel.getByIdWithDetails(data.registration_id);
  if (!registration) {
    const error = new Error('Inscription introuvable.');
    error.statusCode = 404;
    throw error;
  }

  if (registration.user_id !== userId) {
    const error = new Error('Action non autorisée.');
    error.statusCode = 403;
    throw error;
  }

  const amount = Number(data.amount);
  const expectedAmount = Number(registration.formation_price);
  if (!Number.isFinite(amount) || amount <= 0 || amount !== expectedAmount) {
    const error = new Error('Montant invalide. Le montant doit correspondre au prix de la formation.');
    error.statusCode = 400;
    throw error;
  }

  const currency = String(data.currency || ALLOWED_CURRENCY).trim().toUpperCase();
  if (currency !== ALLOWED_CURRENCY) {
    const error = new Error('Devise invalide.');
    error.statusCode = 400;
    throw error;
  }

  return bankTransferModel.createBankTransferPayment({
    registration_id: registration.registration_id,
    user_id: userId,
    amount,
    currency,
    status: PENDING,
    reference: createReference(),
    proof_file: data.proof_file,
  });
};

const getMyBankTransfers = async (userId) => {
  return bankTransferModel.getBankTransfersByUserId(userId);
};

const getBankTransferById = async (id, user) => {
  const transfer = await bankTransferModel.getBankTransferById(id);
  if (!transfer) {
    const error = new Error('Virement introuvable.');
    error.statusCode = 404;
    throw error;
  }

  if (user.role_name !== 'Administrateur' && transfer.user_id !== user.user_id) {
    const error = new Error('Action non autorisée.');
    error.statusCode = 403;
    throw error;
  }

  return transfer;
};

const getAllBankTransfers = async () => {
  return bankTransferModel.getAllBankTransfers();
};

const changeStatus = async (id, user, status, adminNote) => {
  const transfer = await bankTransferModel.getBankTransferById(id);
  if (!transfer) {
    const error = new Error('Virement introuvable.');
    error.statusCode = 404;
    throw error;
  }

  if (transfer.status !== PENDING) {
    const error = new Error('Seul un virement PENDING peut être traité.');
    error.statusCode = 400;
    throw error;
  }

  const updated = await bankTransferModel.updateBankTransferStatus(id, {
    status,
    validated_by: user.user_id,
    admin_note: adminNote,
  });

  if (!updated) {
    const error = new Error('Le virement a déjà été traité.');
    error.statusCode = 400;
    throw error;
  }

  return updated;
};

const validateBankTransfer = (id, user, adminNote) => {
  return changeStatus(id, user, VALIDATED, adminNote);
};

const rejectBankTransfer = (id, user, adminNote) => {
  return changeStatus(id, user, REJECTED, adminNote);
};

module.exports = {
  createBankTransfer,
  getMyBankTransfers,
  getBankTransferById,
  getAllBankTransfers,
  validateBankTransfer,
  rejectBankTransfer,
};
