const dashboardModel = require('../models/dashboard.model');

exports.getDashboardSummary = async () => {
  const [counts, monthlyRegistrations, monthlyPayments, formationByCategory, upcomingSessions] = await Promise.all([
    dashboardModel.getCounts(),
    dashboardModel.getMonthlyRegistrations(),
    dashboardModel.getMonthlyPayments(),
    dashboardModel.getFormationCountsByCategory(),
    dashboardModel.getUpcomingSessions(),
  ]);

  return {
    users: Number(counts.users_count || 0),
    formations: Number(counts.formations_count || 0),
    sessions: Number(counts.sessions_count || 0),
    registrations: Number(counts.registrations_count || 0),
    payments: Number(counts.payments_count || 0),
    certificates: Number(counts.certificates_count || 0),
    monthlyRegistrations: monthlyRegistrations.map((row) => ({
      month: row.month,
      monthLabel: row.month_label,
      count: Number(row.registrations_count || 0),
    })),
    monthlyPayments: monthlyPayments.map((row) => ({
      month: row.month,
      monthLabel: row.month_label,
      totalAmount: Number(row.total_amount || 0),
    })),
    formationByCategory: formationByCategory.map((row) => ({
      categoryName: row.category_name,
      formationCount: Number(row.formation_count || 0),
    })),
    upcomingSessions: upcomingSessions.map((row) => ({
      formationTitle: row.formation_title || '—',
      formationDescription: row.formation_description || '',
      startDate: row.start_date,
      endDate: row.end_date,
      maxPlaces: Number(row.max_places || 0),
      availablePlaces: Number(row.available_places || 0),
      location: row.session_name || '—',
      status: row.status || '—',
    })),
  };
};

exports.getMyDashboard = async (userId) => {
  const userCounts = await dashboardModel.getMyCounts(userId);
  const [upcomingSessions, recentActivities, paymentsTotal] = await Promise.all([
    dashboardModel.getUpcomingSessions(),
    dashboardModel.getMyRecentActivities(userId, 10),
    dashboardModel.getMyPaymentsTotal(userId),
  ]);

  return {
    userId,
    registrations: Number(userCounts.registrations_count || 0),
    paymentsCount: Number(userCounts.payments_count || 0),
    paymentsTotal: Number(paymentsTotal.total_amount || 0),
    certificates: Number(userCounts.certificates_count || 0),
    upcomingSessions: Array.isArray(upcomingSessions) ? upcomingSessions.map((row) => ({
      formationTitle: row.formation_title || '—',
      formationDescription: row.formation_description || '',
      sessionId: row.session_id,
      sessionName: row.session_name || '—',
      startDate: row.start_date,
      endDate: row.end_date,
      maxPlaces: Number(row.max_places || 0),
      availablePlaces: Number(row.available_places || 0),
      status: row.status || '—',
    })) : Number(userCounts.upcoming_sessions_count || 0),
    recentActivities: Array.isArray(recentActivities) ? recentActivities.map((a) => ({
      type: a.type,
      date: a.date,
      formationTitle: a.formation_title,
      sessionName: a.session_name,
      amount: a.amount,
      refId: a.ref_id,
    })) : [],
  };
};
