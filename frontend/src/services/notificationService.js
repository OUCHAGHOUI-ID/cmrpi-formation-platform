import api from './api';

export const normalizeNotification = (item = {}) => ({
  id: item.notification_id || item.id || null,
  title: item.title || '',
  message: item.message || '',
  type: item.type || item.document_type || 'info',
  isRead: item.is_read === true || item.is_read === 't' || item.is_read === 1,
  createdAt: item.created_at || item.createdAt || '',
  raw: item,
});

export async function getMyNotifications() {
  const res = await api.get('/notifications');
  const data = res.data?.data || res.data || [];
  return Array.isArray(data) ? data.map(normalizeNotification) : [];
}

export async function getNotifications() {
  return getMyNotifications();
}

export async function getAdminNotifications() {
  const res = await api.get('/notifications/admin');
  const data = res.data?.data || res.data || [];
  return Array.isArray(data) ? data.map(normalizeNotification) : [];
}

export async function getNotification(id) {
  return getNotificationById(id);
}

export async function getNotificationById(id) {
  const res = await api.get(`/notifications/${id}`);
  const data = res.data?.data || res.data || null;
  return data ? normalizeNotification(data) : null;
}

export async function markAsRead(id) {
  const res = await api.patch(`/notifications/${id}/read`);
  const data = res.data?.data || res.data || null;
  return data ? normalizeNotification(data) : null;
}

export default {
  getMyNotifications,
  getNotifications,
  getAdminNotifications,
  getNotification,
  getNotificationById,
  markAsRead,
};
