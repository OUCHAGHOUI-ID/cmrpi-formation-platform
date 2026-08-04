import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, Loader2 } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getDashboardPath } from '../utils/roleUtils';
import formationService from '../services/formation.service';
import sessionService from '../services/session.service';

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

const isSessionOpen = (status, available_places) => {
  const normalized = (status || '').toString().toLowerCase();
  const open = normalized.includes('ouverte') || normalized.includes('open');
  return open && Number(available_places ?? 0) > 0;
};

export default function FormationRegistrationStep() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const [formation, setFormation] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [isLoadingFormation, setIsLoadingFormation] = useState(true);
  const [isLoadingSessions, setIsLoadingSessions] = useState(true);
  const [formationError, setFormationError] = useState('');
  const [sessionsError, setSessionsError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadFormation() {
      setIsLoadingFormation(true);
      setFormationError('');

      try {
        const data = await formationService.getFormationById(id);
        if (!active) return;
        if (!data || !(data.id || data.formation_id)) {
          setFormation(null);
          setFormationError('Impossible de charger la formation.');
          return;
        }
        setFormation(data);
      } catch (err) {
        if (!active) return;
        setFormation(null);
        setFormationError(err?.message || 'Impossible de charger la formation.');
      } finally {
        if (active) {
          setIsLoadingFormation(false);
        }
      }
    }

    loadFormation();

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    let active = true;

    async function loadSessions() {
      setIsLoadingSessions(true);
      setSessionsError('');

      try {
        const data = await sessionService.getSessions();
        if (!active) return;
        if (!Array.isArray(data)) {
          setSessions([]);
          setSessionsError('Impossible de charger les sessions.');
          return;
        }

        setSessions(data);
      } catch (err) {
        if (!active) return;
        setSessions([]);
        setSessionsError(err?.message || 'Impossible de charger les sessions.');
      } finally {
        if (active) {
          setIsLoadingSessions(false);
        }
      }
    }

    loadSessions();

    return () => {
      active = false;
    };
  }, []);

  const filteredSessions = useMemo(() => {
    if (!formation) return [];
    return sessions.filter((session) => String(session.formation_id) === String(formation.id || formation.formation_id));
  }, [formation, sessions]);

  const handleSelectSession = (session) => {
    const formationId = formation.id || formation.formation_id || id;
    const sessionId = session.session_id || session.id;

    if (!formationId || !sessionId) return;

    const pendingRaw = sessionStorage.getItem('pendingRegistration');
    let pending = { formationId, sessionId };

    if (pendingRaw) {
      try {
        const parsed = JSON.parse(pendingRaw);
        pending = {
          ...parsed,
          formationId,
          sessionId,
        };
      } catch {
        pending = { formationId, sessionId };
      }
    }

    sessionStorage.setItem('pendingRegistration', JSON.stringify(pending));
    navigate(`/formations/${formationId}/inscription/confirmation`);
  };

  useEffect(() => {
    const roleName = user?.role_name || user?.role || '';
    const normalizedRole = (roleName || '').toString().toLowerCase();
    const isApprenant = normalizedRole.includes('apprenant') || normalizedRole.includes('étudiant') || normalizedRole.includes('etudiant');

    if (!isAuthenticated) {
      const formationId = id;
      const pendingRaw = sessionStorage.getItem('pendingRegistration');
      let pending = { formationId };

      if (pendingRaw) {
        try {
          const parsed = JSON.parse(pendingRaw);
          pending = {
            ...parsed,
            formationId,
          };
        } catch {
          pending = { formationId };
        }
      }

      sessionStorage.setItem('pendingRegistration', JSON.stringify(pending));
      navigate('/login', { replace: true });
      return;
    }

    if (isAuthenticated && !isApprenant) {
      const destination = getDashboardPath(roleName);
      navigate(destination, { replace: true });
    }
  }, [id, isAuthenticated, navigate, user]);

  return (
    <div className="space-y-8">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm shadow-slate-200/40">
            {isLoadingFormation ? (
              <div className="text-center py-12">
                <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-blue-600" />
                <p className="text-lg font-medium text-slate-900">Chargement de la formation...</p>
              </div>
            ) : formationError ? (
              <div className="text-center py-12">
                <h1 className="text-3xl font-semibold text-slate-950">Erreur</h1>
                <p className="mt-4 text-slate-600">{formationError}</p>
              </div>
            ) : (
              <div className="grid gap-8 lg:grid-cols-[1.5fr_0.9fr] lg:items-center">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Formation</p>
                    <h1 className="text-4xl font-semibold text-slate-950">{formation.title || 'Formation'}</h1>
                  </div>
                  <p className="max-w-3xl text-sm leading-7 text-slate-600">{formation.description || 'Aucune description disponible.'}</p>
                </div>
                <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Prix</p>
                  <p className="mt-3 text-3xl font-semibold text-slate-950">
                    {formation.price !== undefined && formation.price !== null
                      ? `${typeof formation.price === 'number' ? formation.price.toLocaleString('fr-FR') : formation.price} MAD`
                      : 'Prix indisponible'}
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm shadow-slate-200/40">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Choisissez votre session</p>
                <h2 className="mt-2 text-3xl font-semibold text-slate-950">Sessions disponibles</h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-3xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700">
                <Clock size={18} />
                Sessions pour cette formation
              </div>
            </div>

            {isLoadingSessions ? (
              <div className="text-center py-12">
                <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-blue-600" />
                <p className="text-lg font-medium text-slate-900">Chargement des sessions...</p>
              </div>
            ) : sessionsError ? (
              <div className="text-center py-12">
                <h3 className="text-2xl font-semibold text-slate-950">Erreur</h3>
                <p className="mt-4 text-slate-600">{sessionsError}</p>
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-12 text-center text-slate-700">
                <p className="text-xl font-semibold text-slate-950">Aucune session disponible pour cette formation.</p>
                <p className="mt-3 text-sm">Vérifiez ultérieurement, d'autres sessions peuvent être publiées bientôt.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {filteredSessions.map((session) => {
                  const availablePlaces = Number(session.available_places ?? session.max_places ?? 0);
                  const maxPlaces = Number(session.max_places ?? 0);
                  const canRegister = isSessionOpen(session.status, session.available_places);
                  const isFull = availablePlaces <= 0;

                  return (
                    <div key={session.session_id || session.id} className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6 shadow-sm shadow-slate-200/40">
                      <div className="grid gap-6 lg:grid-cols-[1.6fr_0.9fr] lg:items-center">
                        <div className="space-y-3">
                          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">{session.session_name || 'Session'}</p>
                          <div className="grid gap-4 sm:grid-cols-2">
                            <div>
                              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Début</p>
                              <p className="mt-2 text-base font-semibold text-slate-900">{formatDate(session.start_date)}</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Fin</p>
                              <p className="mt-2 text-base font-semibold text-slate-900">{formatDate(session.end_date)}</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Lieu</p>
                              <p className="mt-2 text-base font-semibold text-slate-900">—</p>
                            </div>
                            <div>
                              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Places</p>
                              <p className="mt-2 text-base font-semibold text-slate-900">{availablePlaces} / {maxPlaces}</p>
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4 rounded-[1.75rem] border border-slate-200 bg-white p-5 text-center">
                          <div className="space-y-2">
                            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Statut</p>
                            <p className="text-lg font-semibold text-slate-950">{session.status || 'Inconnu'}</p>
                          </div>

                          {isFull ? (
                            <div className="rounded-3xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                              Cette session est complète.
                            </div>
                          ) : null}

                          <button
                            type="button"
                            disabled={!canRegister}
                            onClick={() => handleSelectSession(session)}
                            className={`w-full rounded-3xl px-5 py-3 text-sm font-semibold transition ${
                              canRegister
                                ? 'bg-blue-700 text-white hover:bg-blue-800'
                                : 'cursor-not-allowed bg-slate-200 text-slate-500'
                            }`}
                          >
                            {canRegister ? "S'inscrire" : 'Indisponible'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
    </div>
  );
}
