const dashboardModel = require('../models/dashboard.model');

exports.getDashboardSummary = async () => {
  const counts = await dashboardModel.getCounts();
  return {
    users: Number(counts.users_count || 0),
    formations: Number(counts.formations_count || 0),
    sessions: Number(counts.sessions_count || 0),
    registrations: Number(counts.registrations_count || 0),
    payments: Number(counts.payments_count || 0),
    certificates: Number(counts.certificates_count || 0),
  };
};

exports.getMyDashboard = async (userId) => {
  const userCounts = await dashboardModel.getMyCounts(userId);
  return {
    userId,
    registrations: Number(userCounts.registrations_count || 0),
    payments: Number(userCounts.payments_count || 0),
    certificates: Number(userCounts.certificates_count || 0),
    upcomingSessions: Number(userCounts.upcoming_sessions_count || 0),
  };
};
