import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RefreshCcw, Search } from 'lucide-react';
import registrationService from '../../services/registration.service';
import sessionService from '../../services/session.service';
import SessionTable from './components/SessionTable';

const FILTERS = [
  { value: 'all', label: 'Toutes' },
  { value: 'open', label: 'Ouvertes' },
  { value: 'full', label: 'Complètes' },
  { value: 'ended', label: 'Terminées' },
];

const getStatusKey = (status) => {
  const normalized = (status || '').toString().toLowerCase();
  if (normalized.includes('ouverte') || normalized.includes('open')) return 'open';
  if (normalized.includes('complète') || normalized.includes('complete')) return 'full';
  return 'ended';
};

export default function MesSessions() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const PAGE_SIZE = 10;

  const fetchSessions = async () => {
    setIsLoading(true);
    setError('');

    try {
      const registrations = await registrationService.getMyRegistrations();
      const uniqueRegistrations = Array.isArray(registrations)
        ? Array.from(new Map(registrations.map((item) => [String(item.session_id), item])).values())
        : [];

      const enrichedSessions = await Promise.all(
        uniqueRegistrations.map(async (registration) => {
          const session = await sessionService.getSessionById(registration.session_id);
          return {
            ...registration,
            session_name: registration.session_name || session.session_name,
            formation_title: registration.formation_title || session.formation_title || session.formation?.title || '',
            start_date: session.start_date || registration.start_date,
            end_date: session.end_date || registration.end_date,
            max_places: session.max_places,
            available_places: session.available_places,
            session_status: session.status,
            registration_status: registration.status,
          };
        })
      );

      setSessions(enrichedSessions.filter((item) => item && item.session_id));
    } catch (err) {
      setError(err?.message || 'Impossible de charger vos sessions.');
      setSessions([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const filteredSessions = useMemo(() => {
    const query = search.trim().toLowerCase();

    return sessions.filter((session) => {
      const formationText = `${session.formation_title || session.formation?.title || ''}`.toLowerCase();
      const sessionText = `${session.session_name || ''}`.toLowerCase();
      const matchesSearch = query ? formationText.includes(query) || sessionText.includes(query) : true;
      const statusKey = getStatusKey(session.session_status || session.session?.status || '');
      const matchesFilter = filter === 'all' ? true : statusKey === filter;
      return matchesSearch && matchesFilter;
    });
  }, [sessions, search, filter]);

  useEffect(() => {
    setPage(1);
  }, [search, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredSessions.length / PAGE_SIZE));
  const pagedSessions = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredSessions.slice(start, start + PAGE_SIZE);
  }, [filteredSessions, page]);

  const handleView = (session) => {
    navigate(`/apprenant/sessions/${session.session_id}`);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Mes Sessions</p>
          <h1 className="text-4xl font-semibold text-slate-950">Mes Sessions</h1>
        </div>
        <p className="max-w-2xl text-sm text-slate-600">Vos sessions de formations planifiées et passées</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.5fr_0.8fr]">
        <label className="relative block rounded-[2rem] border border-slate-200/80 bg-white px-4 py-3 shadow-sm shadow-slate-200/30">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher par formation..."
            className="w-full bg-transparent pl-11 text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
        </label>

        <div className="inline-flex overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-sm shadow-slate-200/30">
          {FILTERS.map((item) => (
            <button
              type="button"
              key={item.value}
              onClick={() => setFilter(item.value)}
              className={`flex-1 px-4 py-3 text-sm font-semibold transition ${
                filter === item.value
                  ? 'bg-slate-950 text-white'
                  : 'bg-transparent text-slate-600 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-[2rem] border border-slate-200/80 bg-white p-8 shadow-sm shadow-slate-200/30">
          <div className="space-y-6">
            <div className="h-10 w-1/3 rounded-full bg-slate-200" />
            <div className="overflow-hidden rounded-[2rem] bg-slate-100">
              <div className="space-y-4 p-6">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="grid gap-4 text-sm md:grid-cols-[2.5fr_1fr_1fr_1fr_1fr_1fr_1fr]">
                    <div className="h-4 rounded-full bg-slate-200" />
                    <div className="h-4 rounded-full bg-slate-200" />
                    <div className="h-4 rounded-full bg-slate-200" />
                    <div className="h-4 rounded-full bg-slate-200" />
                    <div className="h-4 rounded-full bg-slate-200" />
                    <div className="h-4 rounded-full bg-slate-200" />
                    <div className="h-10 rounded-full bg-slate-200" />
                  </div>
                ))}
              </div>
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
              onClick={fetchSessions}
              className="inline-flex items-center gap-2 rounded-3xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <RefreshCcw size={18} />
              Réessayer
            </button>
          </div>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="rounded-[2rem] border border-slate-200/80 bg-white p-12 text-center shadow-sm shadow-slate-200/30">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-3xl">📅</div>
          <h2 className="mt-6 text-2xl font-semibold text-slate-950">Vous n'avez encore aucune session.</h2>
          <p className="mt-3 text-sm text-slate-600">Découvrez nos formations pour choisir une session.</p>
          <button
            type="button"
            onClick={() => navigate('/formations')}
            className="mt-6 inline-flex items-center justify-center rounded-3xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Voir les formations
          </button>
        </div>
      ) : (
        <>
          <SessionTable sessions={pagedSessions} onView={handleView} />
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2rem] border border-slate-200/80 bg-white p-4 text-sm shadow-sm shadow-slate-200/30">
              <p className="text-slate-600">Page {page} sur {totalPages}</p>
              <div className="inline-flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className="rounded-3xl border border-slate-200 bg-white px-4 py-2 text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Précédent
                </button>
                {Array.from({ length: totalPages }).map((_, index) => {
                  const pageIndex = index + 1;
                  return (
                    <button
                      key={pageIndex}
                      type="button"
                      onClick={() => setPage(pageIndex)}
                      className={`rounded-3xl px-4 py-2 text-slate-700 transition ${
                        page === pageIndex ? 'bg-slate-950 text-white' : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      {pageIndex}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={page === totalPages}
                  className="rounded-3xl border border-slate-200 bg-white px-4 py-2 text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
