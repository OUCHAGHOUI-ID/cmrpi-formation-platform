import { useEffect, useMemo, useState } from 'react';
import { RefreshCcw, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import registrationService from '../../services/registration.service';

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
  if (!rawStatus) return { label: 'En attente', className: 'bg-orange-100 text-orange-700' };
  const normalized = String(rawStatus).trim().toLowerCase();
  return statusBadgeMap[normalized] || { label: String(rawStatus), className: 'bg-slate-100 text-slate-700' };
}

function normalizeRegistration(registration) {
  return {
    id: registration.id || registration.registration_id || registration._id || registration.inscription_id || null,
    formation:
      registration.session?.formation?.title ||
      registration.formation_title ||
      registration.formation_name ||
      registration.formation?.name ||
      registration.formation?.nom ||
      '-',
    session:
      registration.session?.name ||
      registration.session?.title ||
      registration.session_name ||
      registration.session?.session_name ||
      '-',
    registeredAt:
      registration.created_at ||
      registration.inscription_date ||
      registration.registration_date ||
      registration.createdAt ||
      null,
    status: registration.status || registration.statut || registration.registration_status || 'En attente',
    raw: registration,
  };
}

export default function InscriptionsApprenant() {
  const [registrations, setRegistrations] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRegistrations();
  }, []);

  async function fetchRegistrations() {
    setError('');
    setIsLoading(true);

    try {
      const data = await registrationService.getMyRegistrations();
      setRegistrations(Array.isArray(data) ? data.map(normalizeRegistration) : []);
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Impossible de charger vos inscriptions.';
      setError(message);
      toast.error(message);
      setRegistrations([]);
    } finally {
      setIsLoading(false);
    }
  }

  const filteredRegistrations = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return registrations;
    return registrations.filter((registration) => {
      return (
        registration.formation.toLowerCase().includes(query) ||
        registration.session.toLowerCase().includes(query) ||
        registration.status.toLowerCase().includes(query)
      );
    });
  }, [registrations, search]);

  const handleCancel = async (registration) => {
    if (!registration.id) return;
    const confirmed = window.confirm(
      'Voulez-vous vraiment annuler cette inscription ? Cette action est irréversible.'
    );
    if (!confirmed) return;

    setIsMutating(true);
    setError('');

    try {
      await registrationService.deleteRegistration(registration.id);
      toast.success('Inscription annulée avec succès.');
      await fetchRegistrations();
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Impossible d’annuler cette inscription.';
      setError(message);
      toast.error(message);
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Mes inscriptions</p>
          <h1 className="text-4xl font-semibold text-slate-950">Mes inscriptions</h1>
        </div>
        <p className="max-w-2xl text-sm text-slate-600">Voir et gérer vos inscriptions aux formations.</p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full max-w-md">
          <label htmlFor="search" className="sr-only">Rechercher</label>
          <div className="relative rounded-[2rem] border border-slate-200/80 bg-white px-4 py-3 shadow-sm shadow-slate-200/30">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              id="search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher par formation, session ou statut..."
              className="w-full bg-transparent pl-11 text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={fetchRegistrations}
          className="inline-flex items-center justify-center gap-2 rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
        >
          <RefreshCcw size={18} />
          Rafraîchir
        </button>
      </div>

      {error ? (
        <div className="rounded-[2rem] border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 shadow-sm shadow-rose-100">
          {error}
        </div>
      ) : null}

      <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/30">
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="animate-pulse rounded-[1.75rem] bg-slate-100 p-6">
                <div className="mb-4 h-4 w-1/3 rounded-full bg-slate-200" />
                <div className="grid gap-4 text-sm md:grid-cols-[2fr_1fr_1fr_1fr]">
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredRegistrations.length === 0 ? (
          <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-12 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-3xl">📄</div>
            <h2 className="mt-6 text-2xl font-semibold text-slate-950">Aucune inscription trouvée</h2>
            <p className="mt-3 text-sm text-slate-600">
              Vous n’avez pas encore d’inscription ou aucun résultat ne correspond à votre recherche.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Formation</th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Session</th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Date inscription</th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Statut</th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRegistrations.map((registration) => {
                  const statusMeta = getStatusMeta(registration.status);
                  const normalizedStatus = String(registration.status).trim().toLowerCase();
                  const isCancellable = !['annulée', 'annulé', 'cancelled', 'refusée', 'refus', 'refused', 'declined'].includes(normalizedStatus);

                  return (
                    <tr key={registration.id || registration.session} className="hover:bg-slate-50">
                      <td className="px-4 py-4 text-slate-900">{registration.formation}</td>
                      <td className="px-4 py-4 text-slate-600">{registration.session}</td>
                      <td className="px-4 py-4 text-slate-600">{formatDate(registration.registeredAt)}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusMeta.className}`}>
                          {statusMeta.label}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <button
                          type="button"
                          onClick={() => handleCancel(registration)}
                          disabled={!isCancellable || isMutating}
                          className={`inline-flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-semibold transition ${
                            isCancellable
                              ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'cursor-not-allowed border border-slate-200 bg-slate-100 text-slate-400'
                          }`}
                        >
                          <Trash2 size={14} /> Annuler
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
