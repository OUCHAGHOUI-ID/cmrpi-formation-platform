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

export async function getNotifications() {
  const res = await api.get('/notifications');
  const data = res.data?.data || res.data || [];
  return Array.isArray(data) ? data.map(normalizeNotification) : [];
}

export async function markAsRead(id) {
  const res = await api.put(`/notifications/${id}`, { is_read: true });
  return res.data;
}

export default {
  getNotifications,
  markAsRead,
};
