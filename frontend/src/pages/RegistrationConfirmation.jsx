import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, ArrowLeft } from 'lucide-react';
import TopBar from '../components/home/TopBar';
import Navbar from '../components/navbar';
import Footer from '../components/home/Footer';
import registrationService from '../services/registration.service';
import paymentService from '../services/payment.service';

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

const currency = (value) => {
  if (value == null || value === '') return '—';
  return `${Number(value).toLocaleString('fr-FR')} MAD`;
};

const getStatusLabel = (value, defaultLabel) => {
  if (!value) return defaultLabel || '-';
  return value;
};

export default function RegistrationConfirmation() {
  const { registrationId } = useParams();
  const navigate = useNavigate();
  const [registration, setRegistration] = useState(null);
  const [payment, setPayment] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadConfirmation = async () => {
      setIsLoading(true);
      setError('');

      try {
        const registrationData = await registrationService.getRegistrationById(registrationId);
        if (!registrationData) {
          throw new Error('Inscription introuvable.');
        }

        const payments = await paymentService.getPaymentsByRegistrationId(registrationId);
        const currentPayment = Array.isArray(payments) ? payments[0] : null;

        setRegistration(registrationData);
        setPayment(currentPayment);
      } catch (err) {
        setError(err?.message || 'Impossible de charger la confirmation.');
      } finally {
        setIsLoading(false);
      }
    };

    loadConfirmation();
  }, [registrationId]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar />
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-12 shadow-sm shadow-slate-200/40">
          {isLoading ? (
            <div className="text-center">
              <p className="text-lg font-medium text-slate-900">Chargement de la confirmation...</p>
            </div>
          ) : error ? (
            <div className="space-y-6 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-rose-100 text-3xl">❌</div>
              <h1 className="text-3xl font-semibold text-slate-950">Impossible d’afficher la confirmation</h1>
              <p className="text-sm text-slate-600">{error}</p>
              <button
                type="button"
                onClick={() => navigate('/apprenant/inscriptions')}
                className="inline-flex items-center gap-2 rounded-3xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Voir mes inscriptions
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Confirmation</p>
                  <h1 className="text-4xl font-semibold text-slate-950">Paiement confirmé</h1>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="inline-flex items-center gap-2 rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
                >
                  <ArrowLeft size={18} /> Retour
                </button>
              </div>

              <div className="rounded-[2rem] border border-emerald-200 bg-emerald-50 p-8 shadow-sm shadow-emerald-200/30">
                <div className="flex items-center gap-4">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-emerald-100 text-emerald-700">
                    <CheckCircle2 size={24} />
                  </span>
                  <div>
                    <p className="text-lg font-semibold text-slate-950">Votre inscription est confirmée.</p>
                    <p className="text-sm text-slate-700">Le paiement a bien été effectué.</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="space-y-6 rounded-[2rem] border border-slate-200 bg-slate-50 p-8 shadow-sm shadow-slate-200/40">
                  <div className="space-y-3">
                    <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Détails de l’inscription</p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-3xl bg-white p-5 shadow-sm shadow-slate-100">
                        <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Formation</p>
                        <p className="mt-2 text-lg font-semibold text-slate-950">{registration.formation_title || '—'}</p>
                      </div>
                      <div className="rounded-3xl bg-white p-5 shadow-sm shadow-slate-100">
                        <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Session</p>
                        <p className="mt-2 text-lg font-semibold text-slate-950">{registration.session_name || '—'}</p>
                      </div>
                      <div className="rounded-3xl bg-white p-5 shadow-sm shadow-slate-100">
                        <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Date</p>
                        <p className="mt-2 text-lg font-semibold text-slate-950">
                          {formatDate(registration.start_date)} — {formatDate(registration.end_date)}
                        </p>
                      </div>
                      <div className="rounded-3xl bg-white p-5 shadow-sm shadow-slate-100 sm:col-span-2">
                        <p className="text-xs uppercase tracking-[0.16em] text-slate-500">Montant</p>
                        <p className="mt-2 text-lg font-semibold text-slate-950">{currency(registration.formation_price)}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm shadow-slate-200/40">
                  <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
                    <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Statut</p>
                    <p className="mt-3 text-lg font-semibold text-slate-950">{getStatusLabel(registration.status, '—')}</p>
                  </div>
                  <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">
                    <p className="text-sm uppercase tracking-[0.16em] text-slate-500">Paiement</p>
                    <p className="mt-3 text-lg font-semibold text-slate-950">{getStatusLabel(payment?.status, '—')}</p>
                    <p className="mt-2 text-sm text-slate-600">Référence : {payment?.transaction_reference || payment?.reference || '—'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/apprenant/inscriptions')}
                    className="w-full rounded-3xl bg-slate-950 px-6 py-4 text-sm font-semibold text-white transition hover:bg-slate-800"
                  >
                    Voir mes inscriptions
                  </button>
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
