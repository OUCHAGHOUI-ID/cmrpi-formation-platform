import { useState, useMemo, useEffect } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import AdminHeader from './components/AdminHeader';
import { CategoryFormModal, DeleteCategoryDialog, CategoriesGrid } from '../../components/categories';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);

  // Charger les catégories au montage du composant
  useEffect(() => {
    fetchCategories();
  }, []);

  // Récupérer toutes les catégories
  async function fetchCategories() {
    setIsInitialLoading(true);
    try {
      const response = await api.get('/categories');
      const data = response.data?.data || response.data || [];
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Impossible de charger les catégories');
      console.error('Erreur lors du chargement des catégories:', error);
      setCategories([]);
    } finally {
      setIsInitialLoading(false);
    }
  }

  const stats = useMemo(() => {
    return {
      total: categories.length,
      totalFormations: categories.reduce(
        (sum, cat) => sum + (cat.formationCount || cat.formation_count || 0),
        0
      ),
    };
  }, [categories]);

  if (isInitialLoading) {
    return (
      <div className="space-y-6">
        <AdminHeader />
        <div className="flex items-center justify-center rounded-[2rem] border border-slate-200/80 bg-white p-12 shadow-sm">
          <div className="space-y-4 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
            <p className="text-slate-500">Chargement des catégories...</p>
          </div>
        </div>
      </div>
    );
  }

  const handleAddClick = () => {
    setSelectedCategory(null);
    setIsFormOpen(true);
  };

  const handleEditCategory = (category) => {
    setSelectedCategory(category);
    setIsFormOpen(true);
  };

  const handleDeleteCategory = (category) => {
    setSelectedCategory(category);
    setIsDeleteOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    setIsLoading(true);

    try {
      if (selectedCategory) {
        // Modification - PUT /api/categories/:id
        const response = await api.put(
          `/categories/${selectedCategory.category_id || selectedCategory.id}`,
          {
            category_name: formData.name,
            description: formData.description,
          }
        );
        const updatedCategory = response.data?.data || response.data;
        setCategories((prev) =>
          prev.map((cat) =>
            (cat.category_id || cat.id) === (selectedCategory.category_id || selectedCategory.id)
              ? { ...cat, ...updatedCategory }
              : cat
          )
        );
        toast.success('Catégorie modifiée avec succès.');
      } else {
        // Création - POST /api/categories
        const response = await api.post('/categories', {
          category_name: formData.name,
          description: formData.description,
        });
        const newCategory = response.data?.data || response.data;
        setCategories((prev) => [...prev, newCategory]);
        toast.success('Catégorie créée avec succès.');
      }
      setIsFormOpen(false);
      setSelectedCategory(null);
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Une erreur est survenue';
      toast.error(errorMsg);
      console.error('Erreur lors de la soumission du formulaire:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedCategory) return;

    setIsLoading(true);

    try {
      // DELETE /api/categories/:id
      await api.delete(`/categories/${selectedCategory.category_id || selectedCategory.id}`);
      setCategories((prev) =>
        prev.filter((cat) => (cat.category_id || cat.id) !== (selectedCategory.category_id || selectedCategory.id))
      );
      toast.success('Catégorie supprimée avec succès.');
      setIsDeleteOpen(false);
      setSelectedCategory(null);
    } catch (error) {
      const errorMsg = error.response?.data?.message || error.message || 'Une erreur est survenue';
      toast.error(errorMsg);
      console.error('Erreur lors de la suppression:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader />

      {/* En-tête avec titre et bouton */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold text-slate-950">Gestion des catégories</h1>
          <p className="text-sm text-slate-500">
            <span className="font-semibold text-slate-700">{stats.total}</span>{' '}
            {stats.total > 1 ? 'catégories' : 'catégorie'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddClick}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#1E3A8A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 active:scale-95"
        >
          <Plus size={18} />
          Nouvelle catégorie
        </button>
      </div>

      {/* Carte statistiques */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Nombre total</p>
            <p className="text-4xl font-semibold text-slate-950">{stats.total}</p>
            <p className="text-xs text-slate-500">
              {stats.total > 1 ? 'catégories' : 'catégorie'} disponibles
            </p>
          </div>
        </div>

        <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Formations associées</p>
            <p className="text-4xl font-semibold text-slate-950">{stats.totalFormations}</p>
            <p className="text-xs text-slate-500">
              {stats.totalFormations > 1 ? 'formations' : 'formation'} réparties
            </p>
          </div>
        </div>
      </div>

      {/* Grille de catégories */}
      <CategoriesGrid
        categories={categories}
        onEdit={handleEditCategory}
        onDelete={handleDeleteCategory}
      />

      {/* Modals */}
      <CategoryFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedCategory(null);
        }}
        onSubmit={handleFormSubmit}
        category={selectedCategory}
        isLoading={isLoading}
      />

      <DeleteCategoryDialog
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedCategory(null);
        }}
        onConfirm={handleConfirmDelete}
        category={selectedCategory}
        isLoading={isLoading}
      />
    </div>
  );
}
