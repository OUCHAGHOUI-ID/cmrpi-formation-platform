import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getDocuments, createDocument, updateDocument, deleteDocument } from '../services/document.service';

export default function useDocuments() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getDocuments();
      setDocuments(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Impossible de charger les documents.';
      setError(message);
      toast.error(message);
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleCreateDocument = useCallback(async (payload, file) => {
    const created = await createDocument(payload, file);
    await refresh();
    return created;
  }, [refresh]);

  const handleUpdateDocument = useCallback(async (id, payload, file) => {
    const updated = await updateDocument(id, payload, file);
    await refresh();
    return updated;
  }, [refresh]);

  const handleDeleteDocument = useCallback(async (id) => {
    await deleteDocument(id);
    await refresh();
  }, [refresh]);

  return {
    documents,
    loading,
    error,
    createDocument: handleCreateDocument,
    updateDocument: handleUpdateDocument,
    deleteDocument: handleDeleteDocument,
    refresh,
  };
}
