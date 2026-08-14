import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getActualites, createActualite, updateActualite, deleteActualite } from '../services/actualite.service';

export default function useActualites() {
  const [actualites, setActualites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getActualites();
      setActualites(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Erreur lors du chargement des actualités';
      setError(message);
      toast.error(message);
      setActualites([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const handleCreate = useCallback(async (payload) => {
    const created = await createActualite(payload);
    await refresh();
    return created;
  }, [refresh]);

  const handleUpdate = useCallback(async (id, payload) => {
    const updated = await updateActualite(id, payload);
    await refresh();
    return updated;
  }, [refresh]);

  const handleDelete = useCallback(async (id) => {
    await deleteActualite(id);
    await refresh();
  }, [refresh]);

  return {
    actualites,
    loading,
    error,
    createActualite: handleCreate,
    updateActualite: handleUpdate,
    deleteActualite: handleDelete,
    refresh,
  };
}
