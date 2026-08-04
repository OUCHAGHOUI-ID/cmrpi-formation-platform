import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Clock, Award, Tag, Loader2, ClipboardList, Users } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getDashboardPath } from '../utils/roleUtils';
import TopBar from '../components/home/TopBar';
import Navbar from '../components/navbar';
import Footer from '../components/home/Footer';
import formationService from '../services/formation.service';

const splitLines = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter(Boolean);
  return String(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
};

export default function FormationDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const [formation, setFormation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const handleRegisterNow = () => {
    const formationId = formation?.id || formation?.formation_id || id;
    if (!formationId) {
      return;
    }

    if (isAuthenticated) {
      const roleName = user?.role_name || user?.role || '';
      const normalizedRole = (roleName || '').toString().toLowerCase();
      const isApprenant = normalizedRole.includes('apprenant') || normalizedRole.includes('étudiant') || normalizedRole.includes('etudiant');

      if (isApprenant) {
        navigate(`/formations/${formationId}/inscription`);
        return;
      }

      const destination = getDashboardPath(roleName);
      navigate(destination, { replace: true });
      return;
    }

    sessionStorage.setItem(
      'pendingRegistration',
      JSON.stringify({ formationId })
    );
    navigate('/login');
  };

  useEffect(() => {
    let active = true;

    async function loadFormation() {
      setIsLoading(true);
      setError('');

      try {
        const data = await formationService.getFormationById(id);
        if (!active) return;
        if (!data || !(data.id || data.formation_id)) {
          setFormation(null);
          setError('Formation introuvable.');
          return;
        }

        setFormation(data);
      } catch (err) {
        if (!active) return;
        setFormation(null);
        if (err?.message === 'Formation introuvable.') {
          setError('Formation introuvable.');
        } else {
          setError(err?.message || 'Impossible de charger la formation.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadFormation();

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar />
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-sm shadow-slate-200/50">
            <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-blue-600" />
            <p className="text-lg font-medium text-slate-900">Chargement de la formation...</p>
          </div>
        ) : error ? (
          <div className="rounded-[2rem] border border-rose-200 bg-rose-50 p-12 text-center shadow-sm shadow-rose-100">
            <p className="text-lg font-semibold text-rose-700">{error}</p>
          </div>
        ) : formation ? (
          <div className="space-y-8">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm shadow-slate-200/40">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div className="space-y-3">
                  <h1 className="text-3xl font-semibold text-slate-950">{formation.title || 'Formation'}</h1>
                  <p className="max-w-3xl text-sm leading-7 text-slate-600">{formation.description || 'Aucune description disponible.'}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {formation.category_name ? (
                    <span className="rounded-full border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold uppercase tracking-[0.24em] text-slate-700">
                      {formation.category_name}
                    </span>
                  ) : null}
                  {formation.status ? (
                    <span className="rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold uppercase tracking-[0.24em] text-blue-700">
                      {formation.status}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="grid gap-8 xl:grid-cols-[2fr_1fr]">
              <div className="space-y-8">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm shadow-slate-200/40">
                  {formation.image ? (
                    <img src={formation.image} alt={formation.title || 'Image de formation'} className="h-80 w-full rounded-[1.75rem] object-cover" />
                  ) : (
                    <div className="flex h-80 items-center justify-center rounded-[1.75rem] border border-dashed border-slate-200 bg-slate-50 text-base text-slate-500">
                      Image indisponible
                    </div>
                  )}

                  <div className="mt-8 grid gap-4 md:grid-cols-2">
                    {formation.duration ? (
                      <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-700">
                        <div className="flex items-center gap-2 font-semibold text-slate-900">
                          <Clock size={18} /> Durée
                        </div>
                        <p className="mt-2">{formation.duration}</p>
                      </div>
                    ) : null}

                    {formation.level ? (
                      <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-700">
                        <div className="flex items-center gap-2 font-semibold text-slate-900">
                          <Award size={18} /> Niveau
                        </div>
                        <p className="mt-2">{formation.level}</p>
                      </div>
                    ) : null}

                    {formation.price !== undefined && formation.price !== null ? (
                      <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-700">
                        <div className="flex items-center gap-2 font-semibold text-slate-900">
                          <Tag size={18} /> Prix
                        </div>
                        <p className="mt-2">{typeof formation.price === 'number' ? `${formation.price.toLocaleString('fr-FR')} MAD` : formation.price}</p>
                      </div>
                    ) : null}

                    {formation.capacity !== undefined && formation.capacity !== null ? (
                      <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-700">
                        <div className="flex items-center gap-2 font-semibold text-slate-900">
                          <Users size={18} /> Capacité
                        </div>
                        <p className="mt-2">{formation.capacity}</p>
                      </div>
                    ) : null}

                    {formation.available_places !== undefined && formation.available_places !== null ? (
                      <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-700">
                        <div className="flex items-center gap-2 font-semibold text-slate-900">
                          <ClipboardList size={18} /> Places disponibles
                        </div>
                        <p className="mt-2">{formation.available_places}</p>
                      </div>
                    ) : null}
                  </div>
                </div>

                {formation.objectives ? (
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm shadow-slate-200/40">
                    <h2 className="text-xl font-semibold text-slate-950">Objectifs</h2>
                    <div className="mt-4 space-y-3 text-slate-600">
                      {splitLines(formation.objectives).map((objective, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <span className="mt-1 h-2.5 w-2.5 rounded-full bg-blue-600" />
                          <p>{objective}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {formation.programme ? (
                  <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm shadow-slate-200/40">
                    <h2 className="text-xl font-semibold text-slate-950">Programme</h2>
                    <div className="mt-4 space-y-3 text-slate-600">
                      {splitLines(formation.programme).map((item, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <span className="mt-1 h-2.5 w-2.5 rounded-full bg-slate-400" />
                          <p>{item}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <aside className="space-y-6">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/40">
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Résumé</p>
                  <div className="mt-6 space-y-4 text-slate-700">
                    {formation.category_name ? (
                      <div className="flex items-center justify-between text-sm">
                        <span>Catégorie</span>
                        <span className="font-medium text-slate-900">{formation.category_name}</span>
                      </div>
                    ) : null}
                    {formation.duration ? (
                      <div className="flex items-center justify-between text-sm">
                        <span>Durée</span>
                        <span className="font-medium text-slate-900">{formation.duration}</span>
                      </div>
                    ) : null}
                    {formation.level ? (
                      <div className="flex items-center justify-between text-sm">
                        <span>Niveau</span>
                        <span className="font-medium text-slate-900">{formation.level}</span>
                      </div>
                    ) : null}
                    {formation.price !== undefined && formation.price !== null ? (
                      <div className="flex items-center justify-between text-sm">
                        <span>Prix</span>
                        <span className="font-medium text-slate-900">{typeof formation.price === 'number' ? `${formation.price.toLocaleString('fr-FR')} MAD` : formation.price}</span>
                      </div>
                    ) : null}
                    {formation.capacity !== undefined && formation.capacity !== null ? (
                      <div className="flex items-center justify-between text-sm">
                        <span>Capacité</span>
                        <span className="font-medium text-slate-900">{formation.capacity}</span>
                      </div>
                    ) : null}
                    {formation.available_places !== undefined && formation.available_places !== null ? (
                      <div className="flex items-center justify-between text-sm">
                        <span>Places disponibles</span>
                        <span className="font-medium text-slate-900">{formation.available_places}</span>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/40">
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Action</p>
                  <button
                    type="button"
                    onClick={handleRegisterNow}
                    className="mt-6 w-full rounded-3xl bg-blue-700 px-5 py-4 text-sm font-semibold text-white transition hover:bg-blue-800"
                  >
                    S'inscrire maintenant
                  </button>
                </div>
              </aside>
            </div>
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
