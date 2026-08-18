import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, Eye, Trash2, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminHeader from './components/AdminHeader';
import temoignageService from '../../services/temoignage.service';

function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function getStatusMeta(rawStatus) {
  if (!rawStatus) return { label: '-', className: 'bg-slate-100 text-slate-700' };
  const normalized = String(rawStatus).trim().toLowerCase();
  if (normalized === 'publié' || normalized === 'publie' || normalized === 'published') return { label: 'Publié', className: 'bg-emerald-100 text-emerald-700' };
  if (normalized === 'en attente' || normalized === 'pending') return { label: 'En attente', className: 'bg-amber-100 text-amber-700' };
  return { label: 'Refusé', className: 'bg-rose-100 text-rose-700' };
}

function renderStars(n) {
  const stars = [];
  for (let i = 1; i <= 5; i += 1) {
    stars.push(
      <span key={i} className={i <= n ? 'text-yellow-400' : 'text-slate-300'}>★</span>
    );
  }
  return <div className="inline-flex items-center gap-1 text-sm">{stars}</div>;
}

function truncate(text, len = 120) {
  if (!text) return '';
  if (text.length <= len) return text;
  return `${text.slice(0, len)}...`;
}

function ViewModal({ isOpen, item, onClose }) {
  if (!isOpen || !item) return null;
  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-2xl rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Témoignage</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">Détails du témoignage</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100">X</button>
        </div>

        <div className="mt-4 grid gap-4">
          <div className="text-sm text-slate-700">
            <strong>Apprenant :</strong> {item.author_name || [item.first_name, item.last_name].filter(Boolean).join(' ') || 'Apprenant'}
          </div>
          <div className="text-sm text-slate-700">
            <strong>Date :</strong> {formatDate(item.created_at)}
          </div>
          <div className="text-sm text-slate-700">
            <strong>Statut :</strong>{' '}
            <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${getStatusMeta(item.status).className}`}>
              {getStatusMeta(item.status).label}
            </span>
          </div>
          <div className="text-sm text-slate-700">
            <strong>Note :</strong> {renderStars(Number(item.rating))}
          </div>
          {item.image ? (
            <div className="rounded-lg overflow-hidden border border-slate-200">
              <img src={`${(import.meta.env.VITE_API_URL || '/api').replace(/\/api$/, '')}${item.image}`} alt="image" className="w-full object-cover" />
            </div>
          ) : null}

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            {item.message}
          </div>

          <div className="text-right">
            <button type="button" onClick={onClose} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">Fermer</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ConfirmDialog({ isOpen, title, message, onCancel, onConfirm, loading }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-md rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-600">{title}</p>
          <h2 className="text-2xl font-semibold text-slate-950">{message}</h2>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onCancel} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">Annuler</button>
          <button type="button" onClick={onConfirm} disabled={loading} className="inline-flex items-center justify-center rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-70">
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Confirmer
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TemoignagesAdminPage() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState('');
  const [viewItem, setViewItem] = useState(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [ratingFilter, setRatingFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  const fetchItems = async () => {
    setIsLoading(true);
    setError('');
    try {
      const resp = await temoignageService.getAllTemoignages();
      // resp may be { success: true, data: [...] }
      const data = Array.isArray(resp.data) ? resp.data : resp.data || resp;
      setItems(data);
    } catch (err) {
      const status = err?.status || err?.response?.status;
      if (status === 401) setError('Votre session a expiré. Veuillez vous reconnecter.');
      else if (status === 403) setError("Vous n'avez pas les droits nécessaires pour accéder à cette page.");
      else if (status >= 500) setError('Une erreur serveur est survenue. Veuillez réessayer.');
      else setError('Impossible de contacter le serveur.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleView = (item) => {
    setViewItem(item);
    setIsViewOpen(true);
  };

  const getActionErrorMessage = (err, fallback) => {
    const status = err?.status || err?.response?.status;
    const message = err?.response?.data?.message || err?.message || '';

    if (status === 401) {
      return 'Votre session a expiré. Veuillez vous reconnecter.';
    }
    if (status === 403) {
      return "Vous n'avez pas les droits nécessaires pour effectuer cette action.";
    }
    if (status >= 500) {
      return 'Une erreur serveur est survenue. Veuillez réessayer.';
    }
    if (!navigator.onLine || /network|failed|fetch/i.test(message)) {
      return 'Erreur réseau. Vérifiez votre connexion.';
    }

    return message || fallback;
  };

  const openPublishConfirm = (item) => {
    if (item.status && String(item.status).toLowerCase().includes('pub')) {
      return;
    }
    setPendingAction({ type: 'publish', item });
    setIsConfirmOpen(true);
  };

  const openRefuseConfirm = (item) => {
    if (item.status && String(item.status).toLowerCase().includes('refus')) {
      return;
    }
    setPendingAction({ type: 'refuse', item });
    setIsConfirmOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!pendingAction) return;

    const { type, item } = pendingAction;
    setIsMutating(true);
    setIsConfirmOpen(false);

    try {
      if (type === 'publish') {
        await temoignageService.updateTemoignage(item.temoignage_id, { status: 'Publié' });
        setItems((prev) => prev.map((p) => (p.temoignage_id === item.temoignage_id ? { ...p, status: 'Publié' } : p)));
        toast.success('Le témoignage a été publié avec succès.');
      }

      if (type === 'refuse') {
        await temoignageService.updateTemoignage(item.temoignage_id, { status: 'Refusé' });
        setItems((prev) => prev.map((p) => (p.temoignage_id === item.temoignage_id ? { ...p, status: 'Refusé' } : p)));
        toast.success('Le témoignage a été refusé.');
      }
    } catch (err) {
      const fallbackMessage = type === 'publish' ? 'Erreur lors de la publication.' : 'Erreur lors du refus.';
      toast.error(getActionErrorMessage(err, fallbackMessage));
    } finally {
      setPendingAction(null);
      setIsMutating(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsMutating(true);
    try {
      await temoignageService.deleteTemoignage(deleteTarget.temoignage_id);
      setItems((prev) => prev.filter((p) => p.temoignage_id !== deleteTarget.temoignage_id));
      toast.success('Le témoignage a été supprimé avec succès.');
      setIsDeleteOpen(false);
      setDeleteTarget(null);
    } catch (err) {
      toast.error(getActionErrorMessage(err, 'Erreur lors de la suppression.'));
    } finally {
      setIsMutating(false);
    }
  };

  const openDelete = (item) => {
    setDeleteTarget(item);
    setIsDeleteOpen(true);
  };

  const rows = useMemo(() => items.map((it) => ({
    id: it.temoignage_id,
    userLabel: it.author_name || [it.first_name, it.last_name].filter(Boolean).join(' ') || 'Apprenant',
    message: it.message,
    rating: Number(it.rating) || 0,
    date: it.created_at,
    status: it.status,
    raw: it,
  })), [items]);

  const stats = useMemo(() => {
    const total = rows.length;
    const pending = rows.filter((row) => String(row.status || '').toLowerCase() === 'en attente').length;
    const published = rows.filter((row) => String(row.status || '').toLowerCase() === 'publié' || String(row.status || '').toLowerCase() === 'publie').length;
    const refused = rows.filter((row) => String(row.status || '').toLowerCase() === 'refusé' || String(row.status || '').toLowerCase() === 'refuse').length;
    const average = total > 0 ? (rows.reduce((sum, row) => sum + (Number(row.rating) || 0), 0) / total) : 0;

    return {
      total,
      pending,
      published,
      refused,
      average,
    };
  }, [rows]);

  const filteredRows = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return rows.filter((row) => {
      const matchesSearch = !normalizedSearch || (
        (row.userLabel || '').toLowerCase().includes(normalizedSearch) ||
        (row.message || '').toLowerCase().includes(normalizedSearch)
      );

      const matchesStatus = statusFilter === 'all' || String(row.status || '').toLowerCase() === statusFilter;
      const matchesRating = ratingFilter === 'all' || row.rating === Number(ratingFilter);

      return matchesSearch && matchesStatus && matchesRating;
    });
  }, [rows, searchTerm, statusFilter, ratingFilter]);

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setRatingFilter('all');
    setCurrentPage(1);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter, ratingFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedRows = filteredRows.slice((safeCurrentPage - 1) * PAGE_SIZE, safeCurrentPage * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <AdminHeader />

      <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-orange-400">Espace administrateur</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">Témoignages</h1>
        <p className="mt-2 text-sm text-slate-600">Gérez les témoignages envoyés par les apprenants.</p>

        <div className="mt-6">
          <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <div className="rounded-[2rem] border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="space-y-2">
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Total</p>
                <p className="text-4xl font-semibold text-slate-950">{stats.total}</p>
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="space-y-2">
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">En attente</p>
                <p className="text-4xl font-semibold text-slate-950">{stats.pending}</p>
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="space-y-2">
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Publiés</p>
                <p className="text-4xl font-semibold text-slate-950">{stats.published}</p>
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="space-y-2">
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Refusés</p>
                <p className="text-4xl font-semibold text-slate-950">{stats.refused}</p>
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <div className="space-y-2">
                <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Note moyenne</p>
                <p className="text-3xl font-semibold text-slate-950">{stats.average.toFixed(1)} / 5</p>
              </div>
            </div>
          </div>

          <div className="mb-6 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div className="w-full xl:max-w-md">
              <label className="sr-only" htmlFor="testimonial-search">Recherche</label>
              <input
                id="testimonial-search"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher un apprenant ou un message..."
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:bg-white"
              />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="min-w-[170px]">
                <label className="sr-only" htmlFor="status-filter">Filtrer par statut</label>
                <select
                  id="status-filter"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:bg-white"
                >
                  <option value="all">Tous</option>
                  <option value="en attente">En attente</option>
                  <option value="publié">Publié</option>
                  <option value="refusé">Refusé</option>
                </select>
              </div>

              <div className="min-w-[170px]">
                <label className="sr-only" htmlFor="rating-filter">Filtrer par note</label>
                <select
                  id="rating-filter"
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-slate-400 focus:bg-white"
                >
                  <option value="all">Toutes</option>
                  <option value="5">5 étoiles</option>
                  <option value="4">4 étoiles</option>
                  <option value="3">3 étoiles</option>
                  <option value="2">2 étoiles</option>
                  <option value="1">1 étoile</option>
                </select>
              </div>

              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Réinitialiser
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="py-12 text-center">Chargement des témoignages...</div>
          ) : error ? (
            <div className="rounded-lg bg-rose-50 border border-rose-100 p-3 text-sm text-rose-700">{error}</div>
          ) : (!rows || rows.length === 0) ? (
            <div className="text-center py-12">
              <p className="text-lg font-semibold text-slate-900">Aucun témoignage</p>
              <p className="mt-2 text-sm text-slate-600">Les témoignages envoyés par les apprenants apparaîtront ici.</p>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="rounded-[18px] border border-slate-200 bg-slate-50 p-8 text-center">
              <p className="text-lg font-semibold text-slate-900">Aucun témoignage ne correspond à vos critères.</p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full table-auto text-sm">
                  <thead>
                    <tr className="text-left">
                      <th className="p-3">Apprenant</th>
                      <th className="p-3">Témoignage</th>
                      <th className="p-3">Note</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Statut</th>
                      <th className="p-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedRows.map((r) => (
                      <tr key={r.id} className="border-t border-slate-100">
                        <td className="p-3 align-top max-w-[140px]">{r.userLabel}</td>
                        <td className="p-3 align-top max-w-[500px]">{truncate(r.message, 140)} <button type="button" onClick={() => handleView(r.raw)} className="ml-2 text-blue-600 underline">Voir</button></td>
                        <td className="p-3 align-top">{renderStars(Number(r.rating))}</td>
                        <td className="p-3 align-top">{formatDate(r.date)}</td>
                        <td className="p-3 align-top"><span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusMeta(r.status).className}`}>{getStatusMeta(r.status).label}</span></td>
                        <td className="p-3 align-top">
                          <div className="flex flex-wrap gap-2">
                            {!String(r.status).toLowerCase().includes('pub') && (
                              <button type="button" onClick={() => openPublishConfirm(r.raw)} disabled={isMutating} className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50">
                                <CheckCircle size={14} /> Publier
                              </button>
                            )}

                            {!String(r.status).toLowerCase().includes('refus') && (
                              <button type="button" onClick={() => openRefuseConfirm(r.raw)} disabled={isMutating} className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-amber-600 disabled:opacity-50">
                                <XCircle size={14} /> Refuser
                              </button>
                            )}

                            <button type="button" onClick={() => openDelete(r.raw)} disabled={isMutating} className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50">
                              <Trash2 size={14} /> Supprimer
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid gap-4 md:hidden">
                {paginatedRows.map((r) => (
                  <div key={r.id} className="rounded-[18px] border border-slate-200 bg-slate-50 p-4 shadow-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{r.userLabel}</p>
                        <p className="mt-1 text-xs text-slate-500">{formatDate(r.date)}</p>
                      </div>
                      <span className={`inline-flex rounded-full px-2 py-1 text-[11px] font-semibold ${getStatusMeta(r.status).className}`}>
                        {getStatusMeta(r.status).label}
                      </span>
                    </div>

                    <p className="mt-3 text-sm text-slate-700">{truncate(r.message, 180)}</p>
                    <div className="mt-3">{renderStars(Number(r.rating))}</div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {!String(r.status).toLowerCase().includes('pub') && (
                        <button type="button" onClick={() => openPublishConfirm(r.raw)} disabled={isMutating} className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50">
                          <CheckCircle size={14} /> Publier
                        </button>
                      )}

                      {!String(r.status).toLowerCase().includes('refus') && (
                        <button type="button" onClick={() => openRefuseConfirm(r.raw)} disabled={isMutating} className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-amber-600 disabled:opacity-50">
                          <XCircle size={14} /> Refuser
                        </button>
                      )}

                      <button type="button" onClick={() => openDelete(r.raw)} disabled={isMutating} className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50">
                        <Trash2 size={14} /> Supprimer
                      </button>

                      <button type="button" onClick={() => handleView(r.raw)} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100">
                        <Eye size={14} /> Voir
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-200 pt-4 sm:flex-row">
                <div className="text-sm text-slate-600">
                  Page {safeCurrentPage} sur {totalPages}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                    disabled={safeCurrentPage === 1}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ← Précédent
                  </button>

                  {Array.from({ length: totalPages }, (_, index) => index + 1).slice(Math.max(0, safeCurrentPage - 2), Math.min(totalPages, safeCurrentPage + 1)).map((pageNumber) => (
                    <button
                      key={pageNumber}
                      type="button"
                      onClick={() => setCurrentPage(pageNumber)}
                      className={`h-9 min-w-9 rounded-xl px-2 text-sm font-semibold transition ${pageNumber === safeCurrentPage ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
                    >
                      {pageNumber}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                    disabled={safeCurrentPage === totalPages}
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Suivant →
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <ViewModal isOpen={isViewOpen} item={viewItem} onClose={() => setIsViewOpen(false)} />
      <ConfirmDialog
        isOpen={isConfirmOpen}
        title={pendingAction?.type === 'publish' ? 'Publication' : 'Refus'}
        message={pendingAction?.type === 'publish' ? 'Voulez-vous vraiment publier ce témoignage ?' : 'Voulez-vous vraiment refuser ce témoignage ?'}
        onCancel={() => {
          setIsConfirmOpen(false);
          setPendingAction(null);
        }}
        onConfirm={handleConfirmAction}
        loading={isMutating}
      />
      <ConfirmDialog isOpen={isDeleteOpen} title="Suppression" message="Voulez-vous vraiment supprimer ce témoignage ?" onCancel={() => setIsDeleteOpen(false)} onConfirm={handleDeleteConfirm} loading={isMutating} />
    </div>
  );
}
