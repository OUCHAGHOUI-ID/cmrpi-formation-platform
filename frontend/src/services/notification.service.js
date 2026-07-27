import api from './api';

export const normalizeNotification = (item = {}) => {
  return {
    id: item.notification_id || item.id || null,
    title: item.title || '',
    message: item.message || '',
    isRead: item.is_read === true || item.is_read === 't' || item.is_read === 1,
    createdAt: item.created_at || item.createdAt || '',
    updatedAt: item.updated_at || item.updatedAt || '',
    user: item.user || item.user_id || null,
    raw: item,
  };
};

export async function getNotifications() {
  const response = await api.get('/notifications/admin');
  const data = response.data?.data || response.data || [];
  return Array.isArray(data) ? data.map(normalizeNotification) : [];
}

export async function getNotification(id) {
  const response = await api.get(`/notifications/${id}`);
  const data = response.data?.data || response.data || {};
  return normalizeNotification(data);
}

export async function createNotification(payload = {}) {
  const response = await api.post('/notifications', payload);
  const data = response.data?.notification || response.data || {};
  return normalizeNotification(data);
}

export async function updateNotification(id, payload = {}) {
  const response = await api.put(`/notifications/${id}`, payload);
  const data = response.data?.data || response.data || {};
  return normalizeNotification(data);
}

export async function deleteNotification(id) {
  return api.delete(`/notifications/${id}`);
}

const notificationService = {
  getNotifications,
  getNotification,
  createNotification,
  updateNotification,
  deleteNotification,
};

export default notificationService;
 
