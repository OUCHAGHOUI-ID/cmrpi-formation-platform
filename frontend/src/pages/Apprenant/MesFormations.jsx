import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCcw } from 'lucide-react';
import formationService from '../../services/formationService';
import registrationService from '../../services/registration.service';
import sessionService from '../../services/session.service';
import FormationCard from './components/FormationCard';
import FormationDetailsModal from './components/FormationDetailsModal';

export default function MesFormations() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [selectedFormation, setSelectedFormation] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [error, setError] = useState('');

  const fetchFormations = async () => {
    setIsLoading(true);
    setError('');

    try {
      const [registrations, formations, sessions] = await Promise.all([
        registrationService.getMyRegistrations(),
        formationService.getFormations(),
        sessionService.getSessions(),
      ]);

      const sessionMap = new Map(sessions.map((session) => [String(session.id || session.session_id), session]));
      const formationMap = new Map(formations.map((formation) => [String(formation.id || formation.formation_id), formation]));

      const enrolled = [];
      const seenFormationIds = new Set();

      for (const registration of registrations) {
        const session = sessionMap.get(String(registration.session_id));
        if (!session) continue;
        const formation = formationMap.get(String(session.formation_id));
        if (!formation) continue;

        const formationId = String(formation.id || formation.formation_id);
        if (seenFormationIds.has(formationId)) continue;

        seenFormationIds.add(formationId);
        enrolled.push({
          registration,
          session,
          formation,
          progress: registration.progress || formation.progress || 0,
        });
      }

      setItems(enrolled);
    } catch (err) {
      setError(err?.message || 'Impossible de charger vos formations.');
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFormations();
  }, []);

  const handleView = async (formation, session) => {
    setIsLoadingDetails(true);
    setSelectedSession(session);
    setSelectedFormation(null);

    try {
      const details = await formationService.getFormationById(formation.id || formation.formation_id);
      setSelectedFormation(details);
    } catch (err) {
      setError(err?.message || 'Impossible de charger les détails de la formation.');
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleSessionClick = (session) => {
    if (!session) return;
    navigate(`/apprenant/sessions?sessionId=${session.id || session.session_id}`);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Mes formations</p>
          <h1 className="text-4xl font-semibold text-slate-950">Mes formations</h1>
        </div>
        <p className="max-w-2xl text-sm text-slate-600">Consultez et gérez vos formations inscrites</p>
      </div>

      {isLoading ? (
        <div className="rounded-[2rem] border border-slate-200/80 bg-white p-8 text-slate-700 shadow-sm shadow-slate-200/30">
          <div className="animate-pulse space-y-4">
            <div className="h-8 w-52 rounded-full bg-slate-200" />
            <div className="h-6 w-32 rounded-full bg-slate-200" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-4 rounded-[2rem] bg-slate-100 p-6">
                  <div className="h-48 rounded-[1.75rem] bg-slate-200" />
                  <div className="h-4 w-3/4 rounded-full bg-slate-200" />
                  <div className="h-3 w-full rounded-full bg-slate-200" />
                  <div className="h-3 w-5/6 rounded-full bg-slate-200" />
                </div>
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
              onClick={fetchFormations}
              className="inline-flex items-center gap-2 rounded-3xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <RefreshCcw size={18} />
              Réessayer
            </button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[2rem] border border-slate-200/80 bg-white p-12 text-center shadow-sm shadow-slate-200/30">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-3xl">🎓</div>
          <h2 className="mt-6 text-2xl font-semibold text-slate-950">Vous n’êtes inscrit à aucune formation.</h2>
          <p className="mt-3 text-sm text-slate-600">Commencez par explorer les formations disponibles et inscrivez-vous à votre prochain parcours.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => (
            <FormationCard
              key={item.formation.id || item.formation.formation_id}
              formation={item.formation}
              session={item.session}
              progress={item.progress}
              onView={() => handleView(item.formation, item.session)}
              onSession={() => handleSessionClick(item.session)}
            />
          ))}
        </div>
      )}

      <FormationDetailsModal
        open={Boolean(selectedFormation) && !isLoadingDetails}
        formation={selectedFormation}
        session={selectedSession}
        onClose={() => setSelectedFormation(null)}
      />
    </div>
  );
}
