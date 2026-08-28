const bankTransferService = require('../services/bankTransfer.service');

const sendError = (res, error) => {
  return res.status(error.statusCode || 500).json({
    success: false,
    message: error.message,
  });
};

exports.create = async (req, res) => {
  try {
    const transfer = await bankTransferService.createBankTransfer(
      req.body,
      req.user.user_id
    );
    return res.status(201).json({
      success: true,
      message: 'Demande de virement enregistrée.',
      data: transfer,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.getMine = async (req, res) => {
  try {
    const transfers = await bankTransferService.getMyBankTransfers(req.user.user_id);
    return res.status(200).json({ success: true, data: transfers });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.getAll = async (req, res) => {
  try {
    const transfers = await bankTransferService.getAllBankTransfers();
    return res.status(200).json({ success: true, data: transfers });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.getById = async (req, res) => {
  try {
    const transfer = await bankTransferService.getBankTransferById(
      Number(req.params.id),
      req.user
    );
    return res.status(200).json({ success: true, data: transfer });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.validate = async (req, res) => {
  try {
    const transfer = await bankTransferService.validateBankTransfer(
      Number(req.params.id),
      req.user,
      req.body.admin_note
    );
    return res.status(200).json({
      success: true,
      message: 'Virement validé.',
      data: transfer,
    });
  } catch (error) {
    return sendError(res, error);
  }
};

exports.reject = async (req, res) => {
  try {
    const transfer = await bankTransferService.rejectBankTransfer(
      Number(req.params.id),
      req.user,
      req.body.admin_note
    );
    return res.status(200).json({
      success: true,
      message: 'Virement rejeté.',
      data: transfer,
    });
  } catch (error) {
    return sendError(res, error);
  }
};
