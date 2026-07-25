import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import formationService from '../services/formation.service';

export default function useFormations() {
  const [formations, setFormations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchFormations = useCallback(async () => {
    setIsInitialLoading(true);
    setError('');

    try {
      const data = await formationService.getFormations();
      setFormations(data);
    } catch (err) {
      const message = err.message || 'Impossible de charger les formations.';
      setError(message);
      setFormations([]);
      toast.error(message);
    } finally {
      setIsInitialLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const data = await formationService.getCategories();
      setCategories(data);
    } catch (err) {
      setCategories([]);
      console.error(err);
    }
  }, []);

  const getFormationById = useCallback(async (id) => {
    try {
      return await formationService.getFormationById(id);
    } catch (err) {
      const message = err.message || 'Impossible de charger cette formation.';
      toast.error(message);
      return null;
    }
  }, []);

  const createFormation = useCallback(async (values, imageFile) => {
    setIsSubmitting(true);
    try {
      const created = await formationService.createFormation(values, imageFile);
      setFormations((prev) => [created, ...prev]);
      toast.success('Formation créée avec succès.');
      await fetchFormations();
      window.dispatchEvent(new Event('formationsUpdated'));
      return created;
    } catch (err) {
      const message = err.message || 'Impossible de créer la formation.';
      toast.error(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, [fetchFormations]);

  const updateFormation = useCallback(async (id, values, imageFile, existingImage) => {
    setIsSubmitting(true);
    try {
      const updated = await formationService.updateFormation(id, values, imageFile, existingImage);
      setFormations((prev) => prev.map((formation) => (formation.id === id ? updated : formation)));
      toast.success('Formation modifiée avec succès.');
      await fetchFormations();
      window.dispatchEvent(new Event('formationsUpdated'));
      return updated;
    } catch (err) {
      const message = err.message || 'Impossible de modifier la formation.';
      toast.error(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, [fetchFormations]);

  const deleteFormation = useCallback(async (id) => {
    setIsSubmitting(true);
    try {
      await formationService.deleteFormation(id);
      setFormations((prev) => prev.filter((formation) => formation.id !== id));
      toast.success('Formation supprimée avec succès.');
      window.dispatchEvent(new Event('formationsUpdated'));
      return true;
    } catch (err) {
      const message = err.message || 'Impossible de supprimer la formation.';
      toast.error(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  useEffect(() => {
    fetchFormations();
    fetchCategories();
  }, [fetchCategories, fetchFormations]);

  return {
    formations,
    categories,
    isInitialLoading,
    isSubmitting,
    error,
    fetchFormations,
    fetchCategories,
    getFormationById,
    createFormation,
    updateFormation,
    deleteFormation,
  };
}
