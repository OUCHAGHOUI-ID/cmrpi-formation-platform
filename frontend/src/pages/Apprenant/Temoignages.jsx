import React from 'react';
import { Plus, Star, User } from 'lucide-react';
import TestimonialFormModal from './components/TestimonialFormModal';
import { getMyTemoignages } from '../../services/temoignage.service';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

function formatDateShort(dateString) {
  if (!dateString) return '—';
  try {
    const d = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
    return format(d, 'd MMMM yyyy', { locale: fr });
  } catch (e) {
    return dateString;
  }
}

export default function TemoignagesApprenant() {
  // state for testimonials loaded from API
  const [temoignages, setTemoignages] = React.useState([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState('');

  const getStatusBadgeClass = (status) => {
    const s = String(status || '').toLowerCase();
    if (s === 'publié' || s === 'publie') return 'bg-emerald-100 text-emerald-700';
    if (s === 'en attente' || s === 'en_attente') return 'bg-amber-100 text-amber-700';
    return 'bg-rose-100 text-rose-700';
  };

  const renderStars = (n) => {
    const stars = [];
    for (let i = 1; i <= 5; i += 1) {
      const filled = i <= n;
      stars.push(
        <Star key={i} className={filled ? 'text-yellow-400' : 'text-slate-300'} size={16} />
      );
    }
    return <div className="inline-flex items-center gap-1">{stars}</div>;
  };

  const testimonials = temoignages;

  const [isModalOpen, setIsModalOpen] = React.useState(false);

  const handleOpen = () => setIsModalOpen(true);
  const handleClose = () => setIsModalOpen(false);

  const buildImageUrl = (imagePath) => {
    if (!imagePath) return null;
    const api = import.meta.env.VITE_API_URL || '/api';
    const base = api.replace(/\/api$/, '');
    return `${base}${imagePath}`;
  };

  const fetchMyTemoignages = React.useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const resp = await getMyTemoignages();
      // resp expected: { success: true, data: [...] }
      setTemoignages(Array.isArray(resp.data) ? resp.data : resp);
    } catch (err) {
      const status = err?.status || err?.response?.status;
      if (status === 401) setError("Votre session a expiré. Veuillez vous reconnecter.");
      else if (status === 403) setError("Vous n'avez pas accès à ces témoignages.");
      else if (status >= 500) setError("Une erreur serveur est survenue. Veuillez réessayer.");
      else setError("Impossible de contacter le serveur. Vérifiez votre connexion.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    fetchMyTemoignages();
  }, [fetchMyTemoignages]);

  return (
    <div className="space-y-6">
      <TestimonialFormModal
        isOpen={isModalOpen}
        onClose={handleClose}
        onSubmit={() => {
          // after successful creation, refresh list
          fetchMyTemoignages();
        }}
      />

      <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm flex items-start justify-between gap-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-orange-400">Témoignages</p>
          <h1 className="mt-2 text-2xl font-semibold text-slate-900">Témoignages</h1>
          <p className="mt-2 text-sm text-slate-600">Partagez votre expérience avec le CMRPI.</p>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={handleOpen}
            className="inline-flex items-center gap-2 rounded-3xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <Plus size={16} />
            + Ajouter un témoignage
          </button>
        </div>
      </div>

      <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Mes témoignages</h2>
        </div>

        <div className="mt-6">
          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-100 p-3 text-sm text-rose-700 mb-4">{error}</div>
          )}
          {isLoading ? (
            <div className="text-center py-12">Chargement de vos témoignages...</div>
          ) : (!testimonials || testimonials.length === 0) ? (
            <div className="text-center py-12">
              <p className="text-lg font-semibold text-slate-900">Vous n'avez pas encore publié de témoignage.</p>
              <p className="mt-2 text-sm text-slate-600">Partagez votre expérience avec le CMRPI.</p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={handleOpen}
                  className="inline-flex items-center gap-2 rounded-3xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <Plus size={16} />
                  + Ajouter un témoignage
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mt-2">
              {testimonials.map((t) => (
                <article key={t.temoignage_id} className="rounded-[18px] border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      {t.image ? (
                        <img src={buildImageUrl(t.image)} alt="image" className="h-12 w-12 rounded-full object-cover shadow-sm" />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-700">
                          <User size={18} />
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <p className="text-sm text-slate-700">{t.message}</p>
                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {renderStars(Number(t.rating))}
                          <div className="text-xs text-slate-500">{formatDateShort(t.created_at)}</div>
                        </div>
                        <div>
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(t.status)}`}>
                            {t.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
