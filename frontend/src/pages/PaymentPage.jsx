import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  CreditCard,
  Loader2,
  XCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

import TopBar from '../components/home/TopBar';
import Navbar from '../components/navbar';
import Footer from '../components/home/Footer';

import registrationService from '../services/registration.service';
import paymentService from '../services/payment.service';
import bankTransferService from '../services/bankTransfer.service';
import BankTransferPayment from '../components/payment/BankTransferPayment';

const SUCCESS_STATUSES = [
  'payé',
  'paid',
  'validé',
  'valide',
];

const formatDate = (value) => {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

const currency = (value) => {
  if (value == null || value === '') {
    return '—';
  }

  return `${Number(value).toLocaleString('fr-FR')} MAD`;
};

const normalizeStatus = (status) => {
  return String(status || '').trim().toLowerCase();
};

export default function PaymentPage() {
  const { registrationId } = useParams();
  const navigate = useNavigate();

  const [registration, setRegistration] = useState(null);
  const [payment, setPayment] = useState(null);
  const [bankTransfer, setBankTransfer] = useState(null);
  const [bankTransfersError, setBankTransfersError] = useState('');
  const [isBankTransferSubmitting, setIsBankTransferSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [error, setError] = useState('');

  /*
   * =====================================================
   * Charger l'inscription et les paiements
   * =====================================================
   */

  useEffect(() => {
    const loadPaymentData = async () => {
      if (!registrationId) {
        setError('Identifiant de l’inscription manquant.');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError('');

      try {
        const registrationData = await registrationService.getRegistrationById(registrationId);

        if (!registrationData) {
          throw new Error('Inscription introuvable.');
        }

        const [payments, transfers] = await Promise.all([
          paymentService.getPaymentsByRegistrationId(registrationId),
          bankTransferService.getMyBankTransfers(),
        ]);

        const currentPayment =
          Array.isArray(payments) && payments.length > 0
            ? payments[0]
            : null;

        setRegistration(registrationData);
        setPayment(currentPayment);
        setBankTransfer(
          (Array.isArray(transfers) ? transfers : []).find(
            (transfer) => String(transfer.registration_id) === String(registrationId)
          ) || null
        );
      } catch (err) {
        console.error(
          'Erreur chargement paiement :',
          err
        );

        const message =
          err?.response?.data?.message ||
          err?.message ||
          'Impossible de charger les informations de paiement.';

        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

    loadPaymentData();
  }, [registrationId]);

  /*
   * =====================================================
   * Statut du paiement
   * =====================================================
   */

  const paymentStatusLabel = useMemo(() => {
    if (!payment?.status) {
      return 'Aucun paiement enregistré';
    }

    return payment.status;
  }, [payment]);

  const existingPaymentIsSuccessful = useMemo(() => {
    return SUCCESS_STATUSES.includes(
      normalizeStatus(payment?.status)
    );
  }, [payment]);

  /*
   * =====================================================
   * Création de la session Stripe Checkout
   * =====================================================
   */

  const handleCreatePayment = async () => {
    if (!registration) {
      setError('Inscription introuvable.');
      return;
    }

    if (!registrationId) {
      setError(
        'Identifiant de l’inscription manquant.'
      );
      return;
    }

    setError('');
    setIsSubmitting(true);

    try {
      /*
       * IMPORTANT :
       *
       * Nous n'envoyons PAS le prix depuis le frontend.
       *
       * Le backend récupère :
       * - l'inscription
       * - le prix réel
       * - l'utilisateur connecté
       *
       * puis crée la session Stripe.
       */

      const response =
        await paymentService.createCheckoutSession(
          Number(registrationId)
        );

      if (!response?.url) {
        throw new Error(
          response?.message ||
            'Impossible de créer la session Stripe.'
        );
      }

      /*
       * Redirection vers Stripe Checkout
       */

      window.location.href = response.url;
    } catch (err) {
      console.error(
        'Erreur Stripe Checkout :',
        err
      );

      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Le paiement Stripe n’a pas pu être démarré.';

      setError(message);
      setIsSubmitting(false);
    }
  };

  const handleCreateBankTransfer = async () => {
    if (!registration || isBankTransferSubmitting) return;

    setBankTransfersError('');
    setIsBankTransferSubmitting(true);

    try {
      const transfer = await bankTransferService.createBankTransfer({
        registration_id: registration.registration_id || registrationId,
        amount: registration.formation_price,
        currency: 'MAD',
      });

      setBankTransfer(transfer);
      toast.success('Votre demande de paiement par virement bancaire a été enregistrée.');
    } catch (err) {
      const status = err?.status || err?.response?.status;
      const message = status === 400
        ? 'Impossible d’enregistrer le virement. Vérifiez les informations de votre inscription.'
        : status === 401
          ? 'Votre session a expiré. Veuillez vous reconnecter.'
          : status === 403
            ? 'Vous n’êtes pas autorisé à effectuer cette opération.'
            : 'Une erreur est survenue sur le serveur. Veuillez réessayer.';

      setBankTransfersError(message);
      toast.error(message);
    } finally {
      setIsBankTransferSubmitting(false);
    }
  };

  /*
   * =====================================================
   * Loading
   * =====================================================
   */

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <TopBar />
        <Navbar />

        <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-sm">
            <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-blue-600" />

            <p className="text-lg font-medium">
              Chargement des informations de paiement...
            </p>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  /*
   * =====================================================
   * Page principale
   * =====================================================
   */

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar />
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm sm:p-12">

          <div className="space-y-8">

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
                  Paiement
                </p>

                <h1 className="text-4xl font-semibold text-slate-950">
                  Payer votre inscription
                </h1>
              </div>

              <button
                type="button"
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold transition hover:bg-slate-50"
              >
                <ArrowLeft size={18} />
                Retour
              </button>

            </div>

            {/* Erreur */}
            {error && (
              <div className="rounded-[1.75rem] border border-rose-200 bg-rose-50 p-5 text-sm text-rose-700">

                <div className="flex items-center gap-2 font-semibold">
                  <XCircle size={18} />
                  <span>Erreur</span>
                </div>

                <p className="mt-2">
                  {error}
                </p>

              </div>
            )}

            {/* Inscription introuvable */}
            {!registration ? (

              <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-8 text-center">

                <p className="text-lg font-semibold">
                  Aucune inscription trouvée.
                </p>

                <p className="mt-2 text-sm text-slate-600">
                  Veuillez vérifier votre inscription.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    navigate('/apprenant/inscriptions')
                  }
                  className="mt-6 rounded-3xl bg-slate-950 px-6 py-3 text-sm font-semibold text-white"
                >
                  Voir mes inscriptions
                </button>

              </div>

            ) : (

              <>
              <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">

                {/* ====================================
                    Informations inscription
                ==================================== */}

                <div className="space-y-6">

                  <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-8">

                    <p className="text-sm uppercase tracking-[0.2em] text-slate-500">
                      Détails de l’inscription
                    </p>

                    <div className="mt-6 grid gap-4 sm:grid-cols-2">

                      <InfoCard
                        label="Formation"
                        value={
                          registration.formation_title ||
                          '—'
                        }
                      />

                      <InfoCard
                        label="Session"
                        value={
                          registration.session_name ||
                          '—'
                        }
                      />

                      <InfoCard
                        label="Date"
                        value={`${formatDate(
                          registration.start_date
                        )} — ${formatDate(
                          registration.end_date
                        )}`}
                      />

                      <InfoCard
                        label="Prix"
                        value={currency(
                          registration.formation_price
                        )}
                      />

                      <InfoCard
                        label="Statut inscription"
                        value={
                          registration.status || '—'
                        }
                      />

                      <div className="rounded-3xl bg-white p-5 sm:col-span-2">
                        <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                          Statut paiement
                        </p>

                        <p className="mt-2 text-lg font-semibold">
                          {paymentStatusLabel}
                        </p>
                      </div>

                    </div>

                  </div>

                  {/* Paiement existant */}
                  {payment && (
                    <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">

                      <div className="flex items-center gap-3">

                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-slate-200">
                          <CreditCard size={20} />
                        </span>

                        <div>
                          <p className="font-semibold">
                            Paiement existant
                          </p>

                          <p className="text-sm text-slate-600">
                            Un paiement est déjà enregistré.
                          </p>
                        </div>

                      </div>

                      <div className="mt-6 grid gap-4 sm:grid-cols-2">

                        <InfoCard
                          label="Méthode"
                          value={
                            payment.payment_method ||
                            payment.method ||
                            '—'
                          }
                        />

                        <InfoCard
                          label="Référence"
                          value={
                            payment.transaction_reference ||
                            payment.reference ||
                            '—'
                          }
                        />

                        <div className="rounded-3xl bg-white p-5 sm:col-span-2">

                          <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
                            Statut
                          </p>

                          <p className="mt-2 font-semibold">
                            {payment.status || '—'}
                          </p>

                        </div>

                      </div>

                    </div>
                  )}

                </div>

                {/* ====================================
                    Stripe
                ==================================== */}

                <div className="space-y-6 rounded-[2rem] border border-slate-200 bg-white p-8">

                  {existingPaymentIsSuccessful ? (

                    <div className="space-y-5 rounded-[2rem] border border-emerald-200 bg-emerald-50 p-6">

                      <div className="flex items-center gap-3">

                        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                          <CheckCircle2 size={20} />
                        </span>

                        <div>
                          <p className="text-lg font-semibold">
                            Paiement déjà effectué
                          </p>

                          <p className="text-sm text-slate-700">
                            Votre inscription est déjà payée.
                          </p>
                        </div>

                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/registration-confirmation/${registrationId}`
                          )
                        }
                        className="w-full rounded-3xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white"
                      >
                        Voir la confirmation
                      </button>

                    </div>

                  ) : (

                    <>
                      <div className="space-y-3">
                        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-500">
                          Choisissez votre mode de paiement
                        </p>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('card')}
                            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${paymentMethod === 'card' ? 'border-blue-700 bg-blue-50 text-[#142A61]' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
                          >
                            <CreditCard size={20} />
                            <span>
                              <strong className="block text-sm">Carte bancaire</strong>
                              <small className="text-xs text-slate-500">Paiement sécurisé avec Stripe</small>
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('bank-transfer')}
                            className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${paymentMethod === 'bank-transfer' ? 'border-amber-500 bg-amber-50 text-amber-900' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'}`}
                          >
                            <Building2 size={20} />
                            <span>
                              <strong className="block text-sm">Virement bancaire</strong>
                              <small className="text-xs text-slate-500">Pour les entreprises et organisations</small>
                            </span>
                          </button>
                        </div>
                      </div>

                      {paymentMethod === 'bank-transfer' ? (
                        <BankTransferPayment
                          amount={registration.formation_price}
                          formation={registration.formation_title}
                          transfer={bankTransfer}
                          error={bankTransfersError}
                          isSubmitting={isBankTransferSubmitting}
                          onSubmit={handleCreateBankTransfer}
                        />
                      ) : (
                        <>
                      {/* Stripe */}
                      <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">

                        <div className="flex items-center gap-3">

                          <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                            <CreditCard size={22} />
                          </span>

                          <div>
                            <p className="text-lg font-semibold">
                              Paiement sécurisé
                            </p>

                            <p className="text-sm text-slate-600">
                              Paiement sécurisé avec Stripe
                            </p>
                          </div>

                        </div>

                        <div className="mt-5 rounded-3xl bg-white p-5">

                          <p className="text-sm leading-6 text-slate-600">
                            Vous serez redirigé vers Stripe Checkout
                            pour saisir vos informations bancaires.
                          </p>

                        </div>

                      </div>

                      {/* Montant */}
                      <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6">

                        <div className="flex items-center justify-between">

                          <span className="text-sm font-medium text-slate-600">
                            Montant à payer
                          </span>

                          <span className="text-2xl font-bold">
                            {currency(
                              registration.formation_price
                            )}
                          </span>

                        </div>

                      </div>

                      {/* Bouton */}
                      <button
                        type="button"
                        onClick={handleCreatePayment}
                        disabled={isSubmitting}
                        className={`flex w-full items-center justify-center gap-2 rounded-3xl px-6 py-4 text-sm font-semibold text-white transition ${
                          isSubmitting
                            ? 'cursor-not-allowed bg-slate-300 text-slate-600'
                            : 'bg-blue-700 hover:bg-blue-800'
                        }`}
                      >

                        {isSubmitting ? (
                          <>
                            <Loader2
                              size={18}
                              className="animate-spin"
                            />

                            Redirection vers Stripe...
                          </>
                        ) : (
                          <>
                            <CreditCard size={18} />

                            Payer maintenant
                          </>
                        )}

                      </button>

                      <p className="text-sm text-slate-600">
                        Vos informations bancaires sont saisies
                        directement sur Stripe.
                      </p>

                        </>
                      )}

                    </>

                  )}

                </div>

              </div>

              </>

            )}

          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}

/*
 * =====================================================
 * Composant InfoCard
 * =====================================================
 */

function InfoCard({ label, value }) {
  return (
    <div className="rounded-3xl bg-white p-5">

      <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
        {label}
      </p>

      <p className="mt-2 text-lg font-semibold text-slate-950">
        {value}
      </p>

    </div>
  );
}