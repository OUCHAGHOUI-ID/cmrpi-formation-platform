const dashboardService = require('../services/dashboard.service');

exports.getDashboardSummary = async (req, res) => {
  try {
    const summary = await dashboardService.getDashboardSummary();
    res.status(200).json(summary);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

exports.getMyDashboard = async (req, res) => {
  try {
    const dashboard = await dashboardService.getMyDashboard(req.user.user_id);
    res.status(200).json(dashboard);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};
