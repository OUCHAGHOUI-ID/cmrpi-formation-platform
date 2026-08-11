import api from './api';

export async function getDashboard() {
  const response = await api.get('/dashboard');
  return response.data;
}

export async function getMyDashboard() {
  const response = await api.get('/dashboard/me');
  return response.data;
}

export default {
  getDashboard,
  getMyDashboard,
};
