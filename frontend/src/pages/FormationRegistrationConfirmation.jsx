import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import TopBar from '../components/home/TopBar';
import Navbar from '../components/navbar';
import Footer from '../components/home/Footer';
import formationService from '../services/formation.service';
import sessionService from '../services/session.service';
import registrationService from '../services/registration.service';
import { useAuthStore } from '../store/authStore';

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

export default function FormationRegistrationConfirmation() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();
  const [pending, setPending] = useState(null);
  const [formation, setFormation] = useState(null);
  const [session, setSession] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    const raw = sessionStorage.getItem('pendingRegistration');
    if (!raw) {
      setError('Aucune sélection de session trouvée.');
      setIsLoading(false);
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      if (!parsed?.formationId || !parsed?.sessionId) {
        setError('Aucune sélection de session trouvée.');
      } else {
        setPending(parsed);
      }
    } catch {
      setError('Aucune sélection de session trouvée.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!pending) return;

    let active = true;
    setIsLoading(true);
    setError('');

    const loadData = async () => {
      try {
        const [formationData, sessionData] = await Promise.all([
          formationService.getFormationById(pending.formationId),
          sessionService.getSessionById(pending.sessionId),
        ]);

        if (!active) return;

        if (!formationData || !formationData.id) {
          setError('Formation introuvable.');
          return;
        }

        if (!sessionData || !sessionData.session_id) {
          setError('Session introuvable.');
          return;
        }

        if (String(sessionData.formation_id) !== String(formationData.id || formationData.formation_id)) {
          setError('Cette session ne correspond pas à la formation sélectionnée.');
          return;
        }

        setFormation(formationData);
        setSession(sessionData);
      } catch (err) {
        setError(err?.message || 'Impossible de charger les détails de l’inscription.');
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, [pending]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !error) {
      const pendingRaw = sessionStorage.getItem('pendingRegistration');
      if (!pendingRaw) return;

      try {
        const parsed = JSON.parse(pendingRaw);
        if (parsed?.formationId && parsed?.sessionId) {
          sessionStorage.setItem('pendingRegistration', JSON.stringify(parsed));
        }
      } catch {
        // ignore
      }
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, isLoading, error, navigate]);

  const handleConfirm = async () => {
    if (!pending || !session || !formation) return;

    setError('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      if (!isAuthenticated) {
        setError('Votre session a expiré. Veuillez vous reconnecter.');
        return;
      }

      if (session.available_places <= 0) {
        setError('Cette session est complète.');
        return;
      }

      const normalizedStatus = (session.status || '').toString().toLowerCase();
      if (!normalizedStatus.includes('ouverte') && !normalizedStatus.includes('open')) {
        setError('Cette session n’est plus disponible.');
        return;
      }

      const myRegistrations = await registrationService.getMyRegistrations();
      const alreadyRegistered = Array.isArray(myRegistrations)
        ? myRegistrations.some((reg) => String(reg.session_id || reg.session?.session_id || reg.sessionId || reg.session?.id) === String(session.session_id))
        : false;

      if (alreadyRegistered) {
        setError('Vous êtes déjà inscrit à cette session.');
        return;
      }

      const registration = await registrationService.createRegistration(session.session_id, formation.id || formation.formation_id || pending.formationId);
      const registrationId = registration?.registration_id || registration?.id || null;

      if (!registrationId) {
        throw new Error('Impossible de créer l’inscription.');
      }

      sessionStorage.removeItem('pendingRegistration');
      setSuccessMessage('Inscription créée avec succès.');
      navigate(`/payment/${registrationId}`);
    } catch (err) {
      const status = err?.status;
      if (status === 401) {
        setError('Votre session a expiré. Veuillez vous reconnecter.');
        return;
      }
      if (status === 404) {
        setError(err?.message || 'Session ou formation introuvable.');
        return;
      }
      if (status === 409) {
        setError(err?.message || 'Vous êtes déjà inscrit à cette session.');
        return;
      }
      if (status === 400) {
        setError(err?.message || 'Impossible de créer l’inscription.');
        return;
      }
      setError(err?.message || 'Impossible de créer l’inscription. Veuillez réessayer.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const summaryItems = useMemo(() => {
    if (!formation || !session) return [];

    return [
      { label: 'Formation', value: formation.title || '—' },
      { label: 'Session', value: session.session_name || '—' },
      { label: 'Date début', value: formatDate(session.start_date) },
      { label: 'Date fin', value: formatDate(session.end_date) },
      { label: 'Prix', value: formation.price !== undefined && formation.price !== null ? `${typeof formation.price === 'number' ? formation.price.toLocaleString('fr-FR') : formation.price} MAD` : 'Prix indisponible' },
    ];
  }, [formation, session]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar />
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-12 shadow-sm shadow-slate-200/40">
          {isLoading ? (
            <div className="text-center">
              <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-blue-600" />
              <p className="text-lg font-medium text-slate-900">Préparation de la confirmation...</p>
            </div>
          ) : error ? (
            <div className="space-y-6 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-3xl">⚠️</div>
              <h1 className="text-3xl font-semibold text-slate-950">Impossible de confirmer</h1>
              <p className="text-sm text-slate-600">{error}</p>
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 rounded-3xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                <ArrowLeft size={18} /> Retour
              </button>
            </div>
          ) : (
            <div className="space-y-10">
              <div className="space-y-3">
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Confirmation d'inscription</p>
                <h1 className="text-4xl font-semibold text-slate-950">Valider votre inscription</h1>
                <p className="max-w-3xl text-sm text-slate-600">
                  Vérifiez les détails de votre session avant de confirmer votre inscription. Le paiement sera géré à l’étape suivante.
                </p>
              </div>

              <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
                <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-8 shadow-sm shadow-slate-200/40">
                  <div className="grid gap-6">
                    {summaryItems.map((item) => (
                      <div key={item.label} className="flex flex-col gap-2 rounded-3xl border border-slate-200 bg-white p-5">
                        <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{item.label}</p>
                        <p className="text-lg font-semibold text-slate-950">{item.value}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm shadow-slate-200/40">
                  <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6 text-slate-700">
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Résumé</p>
                    <p className="mt-4 text-sm leading-6 text-slate-600">
                      Après confirmation, l’inscription sera créée et vous serez redirigé vers la page de paiement correspondante.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleConfirm}
                    className={`w-full rounded-3xl px-6 py-4 text-sm font-semibold transition ${
                      isSubmitting
                        ? 'cursor-not-allowed bg-slate-200 text-slate-500'
                        : 'bg-blue-700 text-white hover:bg-blue-800'
                    }`}
                  >
                    {isSubmitting ? 'Création de l’inscription...' : 'Confirmer mon inscription'}
                  </button>

                  {successMessage ? (
                    <p className="text-sm font-semibold text-emerald-700">{successMessage}</p>
                  ) : null}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
