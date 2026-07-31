import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, RefreshCcw } from 'lucide-react';
import sessionService from '../../services/sessionService';
import formationService from '../../services/formationService';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const getStatusInfo = (status) => {
  const normalized = (status || '').toString().toLowerCase();
  if (normalized.includes('ouverte') || normalized.includes('open')) {
    return { label: 'Ouverte', badge: 'bg-emerald-100 text-emerald-700' };
  }
  if (normalized.includes('complète') || normalized.includes('complete')) {
    return { label: 'Complète', badge: 'bg-violet-100 text-violet-700' };
  }
  return { label: 'Terminée', badge: 'bg-slate-100 text-slate-600' };
};

export default function SessionDetailsApprenant() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [formation, setFormation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSession = async () => {
    setIsLoading(true);
    setError('');

    try {
      const data = await sessionService.getSessionById(id);
      setSession(data || null);
      if (data?.formation_id) {
        try {
          const formationData = await formationService.getFormationById(data.formation_id);
          setFormation(formationData);
        } catch {
          setFormation(null);
        }
      }
    } catch (err) {
      setError(err?.message || 'Impossible de charger la session.');
      setSession(null);
      setFormation(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSession();
  }, [id]);

  const statusInfo = getStatusInfo(session?.status);
  const totalPlaces = Number(session?.max_places ?? 0);
  const remainingPlaces = Number(session?.available_places ?? 0);
  const progress = totalPlaces > 0 ? Math.round(((totalPlaces - remainingPlaces) / totalPlaces) * 100) : 0;
  const canRegister = statusInfo.label === 'Ouverte';

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-3 rounded-full border border-slate-200/80 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm shadow-slate-200/30">
            <button type="button" onClick={() => navigate(-1)} className="rounded-full bg-slate-100 px-3 py-2 text-slate-700 transition hover:bg-slate-200">
              <ArrowLeft size={16} />
            </button>
            Retour aux sessions
          </div>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Détail de la session</p>
            <h1 className="mt-2 text-4xl font-semibold text-slate-950">Session</h1>
          </div>
          <p className="max-w-2xl text-sm text-slate-600">Consultez les informations détaillées de la session sélectionnée.</p>
        </div>
        {session && (
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <span className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${statusInfo.badge}`}>
              {statusInfo.label}
            </span>
            <button
              type="button"
              disabled={!canRegister}
              onClick={() => navigate(`/apprenant/inscriptions/create/${session.id || session.session_id}`)}
              className={`inline-flex items-center justify-center rounded-3xl px-5 py-3 text-sm font-semibold transition ${
                canRegister
                  ? 'bg-slate-950 text-white hover:bg-slate-800'
                  : 'cursor-not-allowed bg-slate-100 text-slate-500'
              }`}
            >
              {canRegister ? "S'inscrire" : statusInfo.label === 'Complète' ? 'Indisponible' : 'Terminée'}
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="rounded-[2rem] border border-slate-200/80 bg-white p-8 shadow-sm shadow-slate-200/30">
          <div className="space-y-4">
            <div className="h-8 w-1/3 rounded-full bg-slate-200" />
            <div className="h-6 w-1/4 rounded-full bg-slate-200" />
            <div className="space-y-3 pt-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-14 rounded-[1.5rem] bg-slate-100" />
              ))}
            </div>
          </div>
        </div>
      ) : error ? (
        <div className="rounded-[2rem] border border-rose-200 bg-rose-50 p-6 text-slate-900 shadow-sm shadow-rose-100">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-semibold">Une erreur est survenue</h2>
              <p className="mt-2 text-sm text-rose-700">{error}</p>
            </div>
            <button
              type="button"
              onClick={fetchSession}
              className="inline-flex items-center gap-2 rounded-3xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <RefreshCcw size={18} />
              Réessayer
            </button>
          </div>
        </div>
      ) : !session ? (
        <div className="rounded-[2rem] border border-slate-200/80 bg-white p-12 text-center shadow-sm shadow-slate-200/30">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-3xl">📅</div>
          <h2 className="mt-6 text-2xl font-semibold text-slate-950">Session introuvable.</h2>
          <p className="mt-3 text-sm text-slate-600">Cette session n’existe pas ou a été supprimée.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-sm shadow-slate-200/30">
            <div className="grid gap-6 p-6 lg:grid-cols-[1.3fr_0.9fr]">
              <div className="space-y-5">
                <div className="space-y-3">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Formation</p>
                  <h2 className="text-3xl font-semibold text-slate-950">{formation?.title || session.formation_title || 'Formation associée'}</h2>
                  <p className="text-sm leading-7 text-slate-600">{formation?.description || session.description || 'Aucune description disponible.'}</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-[1.75rem] border border-slate-200/80 bg-slate-50 p-5">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Date de début</p>
                    <p className="mt-2 text-lg font-semibold text-slate-900">{formatDate(session.start_date)}</p>
                  </div>
                  <div className="rounded-[1.75rem] border border-slate-200/80 bg-slate-50 p-5">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Date de fin</p>
                    <p className="mt-2 text-lg font-semibold text-slate-900">{formatDate(session.end_date)}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-5 rounded-[2rem] border border-slate-200/80 bg-slate-50 p-6">
                <div className="space-y-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Capacité</p>
                    <p className="mt-2 text-lg font-semibold text-slate-900">{totalPlaces || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Places restantes</p>
                    <p className="mt-2 text-lg font-semibold text-slate-900">{remainingPlaces}/{totalPlaces || '—'}</p>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-blue-700 transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-200/30">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Statut</p>
              <p className="mt-3 text-2xl font-semibold text-slate-950">{statusInfo.label}</p>
            </div>
            <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-200/30">
              <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Session ID</p>
              <p className="mt-3 text-2xl font-semibold text-slate-950">{session.id || session.session_id || '—'}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
