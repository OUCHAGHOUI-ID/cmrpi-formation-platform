import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Edit3, Loader2, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminHeader from './components/AdminHeader';
import registrationService from '../../services/registration.service';

const statusOptions = [
  { value: 'En attente', label: 'En attente' },
  { value: 'Confirmée', label: 'Confirmée' },
  { value: 'Refusée', label: 'Refusée' },
  { value: 'Annulée', label: 'Annulée' },
];

const statusBadgeMap = {
  'confirmée': { label: 'Confirmée', className: 'bg-emerald-100 text-emerald-700' },
  confirmed: { label: 'Confirmée', className: 'bg-emerald-100 text-emerald-700' },
  'en attente': { label: 'En attente', className: 'bg-orange-100 text-orange-700' },
  pending: { label: 'En attente', className: 'bg-orange-100 text-orange-700' },
  annulée: { label: 'Annulée', className: 'bg-rose-100 text-rose-700' },
  cancelled: { label: 'Annulée', className: 'bg-rose-100 text-rose-700' },
  annulé: { label: 'Annulée', className: 'bg-rose-100 text-rose-700' },
  refusée: { label: 'Refusée', className: 'bg-slate-100 text-slate-700' },
  refused: { label: 'Refusée', className: 'bg-slate-100 text-slate-700' },
  declined: { label: 'Refusée', className: 'bg-slate-100 text-slate-700' },
};

const statusSchema = z.object({
  status: z.string().min(1, 'Le statut est requis.'),
});

function getErrorMessage(error) {
  return error?.response?.data?.message || error?.message || 'Erreur inconnue.';
}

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
  if (!rawStatus) {
    return { label: '-', className: 'bg-slate-100 text-slate-700' };
  }

  const normalized = String(rawStatus).trim().toLowerCase();
  return statusBadgeMap[normalized] || { label: String(rawStatus), className: 'bg-slate-100 text-slate-700' };
}

function getFullName(registration) {
  const firstName = registration.first_name || registration.prenom || registration.user?.first_name || registration.learner?.first_name || '';
  const lastName = registration.last_name || registration.nom || registration.user?.last_name || registration.learner?.last_name || '';
  return [firstName, lastName].filter(Boolean).join(' ') || 'Apprenant inconnu';
}

function getEmail(registration) {
  return (
    registration.email ||
    registration.user?.email ||
    registration.learner?.email ||
    registration.apprenant?.email ||
    '-'
  );
}

function getFormationName(registration) {
  return (
    registration.formation_title ||
    registration.formation_name ||
    registration.formation?.title ||
    registration.formation?.name ||
    registration.formation?.formation_name ||
    registration.formation?.nom ||
    '-'
  );
}

function getSessionName(registration) {
  return (
    registration.session_name ||
    registration.session?.name ||
    registration.session?.title ||
    registration.session?.periode ||
    registration.session?.period ||
    registration.session?.session_name ||
    '-'
  );
}

function getAvatarUrl(registration) {
  return (
    registration.avatar ||
    registration.user?.avatar_url ||
    registration.learner?.avatar ||
    registration.apprenant?.avatar ||
    registration.image ||
    ''
  );
}

function normalizeRegistration(registration) {
  return {
    id: registration.id || registration.registration_id || registration._id || registration.inscription_id || null,
    fullname: getFullName(registration),
    email: getEmail(registration),
    formation: getFormationName(registration),
    session: getSessionName(registration),
    avatar: getAvatarUrl(registration),
    registeredAt: registration.created_at || registration.inscription_date || registration.registration_date || registration.createdAt || null,
    status: registration.status || registration.statut || registration.registration_status || '',
    raw: registration,
  };
}

function StatusModal({ isOpen, registration, onClose, onSubmit, isSaving }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(statusSchema),
    defaultValues: { status: registration?.status || '' },
  });

  useEffect(() => {
    if (registration) {
      reset({ status: registration.status || '' });
    }
  }, [registration, reset]);

  if (!isOpen || !registration) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-md rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Modifier le statut</p>
          <h2 className="text-2xl font-semibold text-slate-950">Mettre à jour l’inscription</h2>
          <div className="grid gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            <p><span className="font-semibold text-slate-900">Nom :</span> {registration.fullname}</p>
            <p><span className="font-semibold text-slate-900">Email :</span> {registration.email}</p>
            <p><span className="font-semibold text-slate-900">Formation :</span> {registration.formation}</p>
            <p><span className="font-semibold text-slate-900">Session :</span> {registration.session}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <div>
            <label htmlFor="status" className="mb-2 block text-sm font-semibold text-slate-700">
              Statut
            </label>
            <select
              id="status"
              {...register('status')}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Choisir un statut</option>
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {errors.status ? (
              <p className="mt-2 text-sm text-rose-600">{errors.status.message}</p>
            ) : null}
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-70"
            >
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteRegistrationDialog({ isOpen, registration, onClose, onConfirm, isDeleting }) {
  if (!isOpen || !registration) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-md rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-600">Suppression</p>
          <h2 className="text-2xl font-semibold text-slate-950">Supprimer l’inscription ?</h2>
          <p className="text-sm leading-6 text-slate-600">
            Êtes-vous sûr de vouloir supprimer cette inscription ?
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center justify-center rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-70"
          >
            {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

export default function RegistrationsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState('');
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const filteredRegistrations = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return registrations;

    return registrations.filter((registration) => {
      return (
        registration.fullname.toLowerCase().includes(query) ||
        registration.email.toLowerCase().includes(query) ||
        registration.formation.toLowerCase().includes(query) ||
        registration.session.toLowerCase().includes(query) ||
        registration.status.toLowerCase().includes(query)
      );
    });
  }, [registrations, search]);

  useEffect(() => {
    fetchRegistrations();
  }, []);

  async function fetchRegistrations() {
    setError('');
    setIsLoading(true);

    try {
      const data = await registrationService.getAdminRegistrations();
      const normalized = Array.isArray(data) ? data.map(normalizeRegistration) : [];
      setRegistrations(normalized);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
      setRegistrations([]);
    } finally {
      setIsLoading(false);
    }
  }

  const handleOpenStatusModal = (registration) => {
    setSelectedRegistration(registration);
    setIsStatusModalOpen(true);
  };

  const handleOpenDeleteDialog = (registration) => {
    setSelectedRegistration(registration);
    setIsDeleteDialogOpen(true);
  };

  const handleCloseModals = () => {
    setSelectedRegistration(null);
    setIsStatusModalOpen(false);
    setIsDeleteDialogOpen(false);
  };

  const handleUpdateStatus = async (values) => {
    if (!selectedRegistration) return;

    setIsMutating(true);
    setError('');

    try {
      await registrationService.updateRegistrationStatus(selectedRegistration.id, values.status);
      toast.success('Statut mis à jour avec succès.');
      handleCloseModals();
      await fetchRegistrations();
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setIsMutating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedRegistration) return;

    setIsMutating(true);
    setError('');

    try {
      await registrationService.deleteRegistration(selectedRegistration.id);
      toast.success('Inscription supprimée avec succès.');
      handleCloseModals();
      await fetchRegistrations();
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold text-slate-950">Gestion des inscriptions</h1>
          <p className="text-sm text-slate-500">
            <span className="font-semibold text-slate-700">{registrations.length}</span>{' '}
            inscriptions au total
          </p>
        </div>

        <div className="w-full max-w-md">
          <label htmlFor="search" className="sr-only">
            Rechercher
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              id="search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher..."
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-4xl border border-slate-200 bg-white p-6 shadow-sm">
        {error ? (
          <div className="mb-6 rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex animate-pulse items-center gap-4 rounded-3xl bg-slate-100 px-4 py-5">
                <div className="h-12 w-12 rounded-full bg-slate-200" />
                <div className="grid flex-1 gap-3 md:grid-cols-4">
                  <div className="h-4 w-full rounded-full bg-slate-200" />
                  <div className="h-4 w-full rounded-full bg-slate-200" />
                  <div className="h-4 w-full rounded-full bg-slate-200" />
                  <div className="h-4 w-full rounded-full bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredRegistrations.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-10 text-center">
            <p className="text-xl font-semibold text-slate-900">Aucune inscription trouvée</p>
            <p className="mt-2 text-sm text-slate-600">
              Aucune inscription disponible pour le moment ou ne correspondant pas à votre recherche.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-[0.24em] text-slate-500">
                <tr>
                  <th className="px-4 py-4">Apprenant</th>
                  <th className="px-4 py-4">Email</th>
                  <th className="px-4 py-4">Formation</th>
                  <th className="px-4 py-4">Session</th>
                  <th className="px-4 py-4">Date d'inscription</th>
                  <th className="px-4 py-4">Statut</th>
                  <th className="px-4 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredRegistrations.map((registration) => {
                  const badge = getStatusMeta(registration.status);

                  return (
                    <tr key={registration.id || registration.email} className="hover:bg-slate-50">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
                            {registration.avatar ? (
                              <img
                                src={registration.avatar}
                                alt={registration.fullname}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              registration.fullname
                                .split(' ')
                                .slice(0, 2)
                                .map((part) => part[0])
                                .join('')
                                .toUpperCase()
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-900">{registration.fullname}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-slate-600">{registration.email}</td>
                      <td className="px-4 py-4 text-slate-600">{registration.formation}</td>
                      <td className="px-4 py-4 text-slate-600">{registration.session}</td>
                      <td className="px-4 py-4 text-slate-600">{formatDate(registration.registeredAt)}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenStatusModal(registration)}
                            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                          >
                            <Edit3 size={14} /> 
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenDeleteDialog(registration)}
                            className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                          >
                            <Trash2 size={14} /> 
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <StatusModal
        isOpen={isStatusModalOpen}
        registration={selectedRegistration}
        onClose={handleCloseModals}
        onSubmit={handleUpdateStatus}
        isSaving={isMutating}
      />
      <DeleteRegistrationDialog
        isOpen={isDeleteDialogOpen}
        registration={selectedRegistration}
        onClose={handleCloseModals}
        onConfirm={handleConfirmDelete}
        isDeleting={isMutating}
      />
    </div>
  );
}
