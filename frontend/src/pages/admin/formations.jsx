import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import AdminHeader from './components/AdminHeader';
import SearchFormation from '../../components/formations/SearchFormation';
import FormationTable from '../../components/formations/FormationTable';
import FormationDetailsModal from '../../components/formations/FormationDetailsModal';
import FormationFormModal from '../../components/formations/FormationFormModal';
import DeleteFormationDialog from '../../components/formations/DeleteFormationDialog';
import useFormations from '../../hooks/useFormations';
// formationService not used directly in this page (use hook). Removed unused import.

export default function FormationsPage() {
  const { formations, categories, isInitialLoading, isSubmitting, error, fetchFormations, getFormationById, createFormation, updateFormation, deleteFormation } = useFormations();
  const [search, setSearch] = useState('');
  const [selectedFormation, setSelectedFormation] = useState(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);

  const filteredFormations = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return formations;

    return formations.filter((formation) => {
      const fields = [formation.title, formation.category_name, formation.level]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return fields.includes(query);
    });
  }, [formations, search]);

  const handleAddClick = () => {
    setSelectedFormation(null);
    setIsFormOpen(true);
  };

  const handleView = async (formation) => {
    const id = formation.id || formation.formation_id;
    setIsLoadingDetails(true);
    try {
      const data = await getFormationById(id);
      setSelectedFormation(data || formation);
      setIsViewOpen(true);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleEdit = async (formation) => {
    const id = formation.id || formation.formation_id;
    setIsLoadingDetails(true);
    try {
      const data = await getFormationById(id);
      setSelectedFormation(data || formation);
      setIsFormOpen(true);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleDelete = (formation) => {
    setSelectedFormation(formation);
    setIsDeleteOpen(true);
  };

  const handleSubmit = async (values) => {
    const payload = values;
    try {
      const normalizedValues = {
        title: payload.title,
        description: payload.description,
        category_id: payload.category_id,
        price: Number(payload.price ?? 0),
        level: payload.level,
        duration: Number(payload.duration ?? 0),
        status: payload.status,
      };

      if (selectedFormation) {
        await updateFormation(selectedFormation.id, normalizedValues, payload.imageFile, payload.existingImage);
      } else {
        await createFormation(normalizedValues, payload.imageFile);
      }
      setIsFormOpen(false);
      setSelectedFormation(null);
      await fetchFormations();
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data?.errors?.[0]?.msg || err?.message || 'Une erreur est survenue';
      console.error('[formations] API error', err?.response?.data || err);
      console.error('[formations] full error', err);
      alert(message);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedFormation) return;
    await deleteFormation(selectedFormation.id);
    setIsDeleteOpen(false);
    setSelectedFormation(null);
  };

  return (
    <div className="space-y-6">
      <AdminHeader />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold text-slate-950">Gestion des formations</h1>
          <p className="text-sm text-slate-500">
            <span className="font-semibold text-slate-700">{formations.length}</span>{' '}
            {formations.length > 1 ? 'formations' : 'formation'}
          </p>
        </div>
        <button type="button" onClick={handleAddClick} className="inline-flex items-center gap-2 rounded-2xl bg-[#1E3A8A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 active:scale-95">
          <Plus size={18} />
          Nouvelle formation
        </button>
      </div>

      <div className="rounded-[2rem] border border-slate-200/80 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Recherche rapide</p>
            <p className="mt-1 text-sm text-slate-500">Filtrez par nom, catégorie ou niveau.</p>
          </div>
          <SearchFormation value={search} onChange={setSearch} />
        </div>
      </div>

      {error ? (
        <div className="rounded-[2rem] border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          {error}
        </div>
      ) : (
        <FormationTable formations={filteredFormations} isLoading={isInitialLoading} onView={handleView} onEdit={handleEdit} onDelete={handleDelete} />
      )}

      <FormationDetailsModal isOpen={isViewOpen && !isLoadingDetails} onClose={() => setIsViewOpen(false)} formation={selectedFormation} />
      <FormationFormModal isOpen={isFormOpen} onClose={() => { setIsFormOpen(false); setSelectedFormation(null); }} onSubmit={handleSubmit} formation={selectedFormation} categories={categories} isLoading={isSubmitting} />
      <DeleteFormationDialog isOpen={isDeleteOpen} onClose={() => { setIsDeleteOpen(false); setSelectedFormation(null); }} onConfirm={handleConfirmDelete} formation={selectedFormation} isLoading={isSubmitting} />
    </div>
  );
}
