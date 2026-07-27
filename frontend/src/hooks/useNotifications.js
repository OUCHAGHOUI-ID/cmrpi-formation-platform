import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getNotifications, createNotification, updateNotification, deleteNotification } from '../services/notification.service';

export default function useNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getNotifications();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Erreur lors du chargement des notifications';
      setError(message);
      toast.error(message);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleCreate = useCallback(async (payload) => {
    const created = await createNotification(payload);
    await refresh();
    return created;
  }, [refresh]);

  const handleUpdate = useCallback(async (id, payload) => {
    const updated = await updateNotification(id, payload);
    await refresh();
    return updated;
  }, [refresh]);

  const handleDelete = useCallback(async (id) => {
    await deleteNotification(id);
    await refresh();
  }, [refresh]);

  return {
    notifications,
    loading,
    error,
    createNotification: handleCreate,
    updateNotification: handleUpdate,
    deleteNotification: handleDelete,
    refresh,
  };
}
