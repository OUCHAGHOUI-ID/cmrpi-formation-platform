import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Clock, CreditCard, RefreshCcw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import paymentService from '../../services/payment.service';
import bankTransferService from '../../services/bankTransfer.service';
import registrationService from '../../services/registration.service';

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

function currency(value, currencyCode = 'MAD') {
  if (value == null || value === '') return '-';
  return `${Number(value).toLocaleString('fr-FR')} ${currencyCode}`;
}

function normalizeStatus(status) {
  return String(status || '').trim().toLowerCase();
}

function isValidatedStatus(status) {
  return ['validé', 'valide', 'validated', 'paid', 'payé'].includes(normalizeStatus(status));
}

function isPendingStatus(status) {
  return ['en attente', 'pending'].includes(normalizeStatus(status));
}

function getStatusBadge(status) {
  const normalizedStatus = normalizeStatus(status);
  if (isValidatedStatus(status)) return { label: 'Validé', className: 'bg-emerald-100 text-emerald-700' };
  if (isPendingStatus(status)) return { label: 'En attente', className: 'bg-orange-100 text-orange-700' };
  if (['refusé', 'refuse', 'rejeté', 'rejete', 'rejected', 'refused', 'declined'].includes(normalizedStatus)) return { label: 'Refusé', className: 'bg-rose-100 text-rose-700' };
  return { label: status || '-', className: 'bg-slate-100 text-slate-700' };
}

export default function PaiementsApprenant() {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    setIsLoading(true);
    setError('');

    try {
      const results = await Promise.allSettled([
        paymentService.getMyPayments(),
        bankTransferService.getMyBankTransfers(),
        registrationService.getMyRegistrations(),
      ]);
      const [stripeResult, bankResult, registrationResult] = results;
      const stripePayments = stripeResult.status === 'fulfilled' && Array.isArray(stripeResult.value) ? stripeResult.value : [];
      const bankTransfers = bankResult.status === 'fulfilled' && Array.isArray(bankResult.value) ? bankResult.value : [];
      const registrations = registrationResult.status === 'fulfilled' && Array.isArray(registrationResult.value) ? registrationResult.value : [];
      const registrationsById = new Map(
        registrations.map((registration) => [
          String(registration.registration_id || registration.id),
          registration.formation_title || registration.formation_name || registration.formation?.title || '-',
        ])
      );

      const normalizedStripePayments = stripePayments.map((p) => ({
        id: `stripe-${p.payment_id || p.id}`,
        formation: p.formation_title || p.formation || p.formation_name || (p.formation?.title ?? '-'),
        amount: p.amount ?? p.montant ?? 0,
        currency: p.currency || 'MAD',
        date: p.payment_date || p.created_at || p.date || null,
        method: p.payment_method || p.method || p.methode || 'Carte bancaire',
        reference: p.transaction_reference || p.reference || p.ref || '-',
        status: p.status || p.statut || '-',
      }));
      const normalizedBankTransfers = bankTransfers.map((transfer) => ({
        id: `bank-${transfer.id}`,
        formation: transfer.formation_title || registrationsById.get(String(transfer.registration_id)) || '-',
        amount: transfer.amount ?? 0,
        currency: transfer.currency || 'MAD',
        date: transfer.created_at || null,
        method: 'Virement bancaire',
        reference: transfer.reference || '-',
        status: transfer.status || '-',
      }));

      setPayments([...normalizedStripePayments, ...normalizedBankTransfers].sort((first, second) => (
        new Date(second.date || 0).getTime() - new Date(first.date || 0).getTime()
      )));
      if (stripeResult.status === 'rejected' && bankResult.status === 'rejected') {
        throw stripeResult.reason;
      }
      if (stripeResult.status === 'rejected' || bankResult.status === 'rejected') {
        setError('Une partie de vos paiements n’a pas pu être chargée.');
      }
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Impossible de charger vos paiements.';
      setError(message);
      toast.error(message);
      setPayments([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPayments = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter((payment) => (
      (payment.formation || '').toLowerCase().includes(q) ||
      (payment.method || '').toLowerCase().includes(q) ||
      (payment.reference || '').toLowerCase().includes(q) ||
      (payment.status || '').toLowerCase().includes(q)
    ));
  }, [payments, search]);

  const stats = useMemo(() => {
    const total = payments.reduce((sum, payment) => {
      return sum + (isValidatedStatus(payment.status) ? Number(payment.amount) || 0 : 0);
    }, 0);

    const validatedCount = payments.filter((payment) => isValidatedStatus(payment.status)).length;
    const pendingCount = payments.filter((payment) => isPendingStatus(payment.status)).length;

    return {
      totalEncaisse: total,
      validatedCount,
      pendingCount,
    };
  }, [payments]);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Paiements</p>
          <h1 className="text-4xl font-semibold text-slate-950">Historique des paiements</h1>
        </div>
        <p className="max-w-2xl text-sm text-slate-600">Consultez l’historique de vos paiements sur la plateforme.</p>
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
              placeholder="Rechercher par formation, méthode ou statut..."
              className="w-full bg-transparent pl-11 text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={fetchPayments}
          className="inline-flex items-center justify-center gap-2 rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
        >
          <RefreshCcw size={18} />
          Rafraîchir
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-slate-700 p-6 text-white shadow-lg shadow-slate-900/10">
          <div className="absolute right-6 top-6 rounded-2xl bg-slate-800/80 p-3 text-slate-200 shadow-lg shadow-slate-950/20">
            <CreditCard size={24} />
          </div>
          <p className="text-sm uppercase tracking-[0.2em] text-slate-300">Total payé</p>
          <p className="mt-3 text-3xl font-semibold">{currency(stats.totalEncaisse)}</p>
          <p className="mt-2 text-xs text-slate-300/80">Somme des paiements validés</p>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-emerald-500 to-emerald-400 p-6 text-white shadow-lg shadow-emerald-500/20">
          <div className="absolute right-6 top-6 rounded-2xl bg-white/10 p-3 text-white shadow-lg shadow-emerald-900/20">
            <CheckCircle2 size={24} />
          </div>
          <p className="text-sm uppercase tracking-[0.2em] text-emerald-100">Paiements validés</p>
          <p className="mt-3 text-3xl font-semibold">{stats.validatedCount}</p>
          <p className="mt-2 text-xs text-emerald-100/80">Paiements confirmés</p>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-amber-400 to-amber-300 p-6 text-slate-950 shadow-lg shadow-amber-400/20">
          <div className="absolute right-6 top-6 rounded-2xl bg-white/20 p-3 text-slate-950 shadow-lg shadow-amber-500/20">
            <Clock size={24} />
          </div>
          <p className="text-sm uppercase tracking-[0.2em] text-slate-800">En attente</p>
          <p className="mt-3 text-3xl font-semibold">{stats.pendingCount}</p>
          <p className="mt-2 text-xs text-slate-800/80">Paiements en attente</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/30">
        {error ? (
          <div className="mb-6 rounded-[1.75rem] border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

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
        ) : filteredPayments.length === 0 ? (
          <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-12 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-3xl">💳</div>
            <h2 className="mt-6 text-2xl font-semibold text-slate-950">Aucun paiement trouvé</h2>
            <p className="mt-3 text-sm text-slate-600">Vous n’avez aucun paiement enregistré ou la recherche ne retourne aucun résultat.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Formation</th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Montant</th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Date</th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Méthode</th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Référence</th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Statut</th>
                </tr>
              </thead>
              <tbody>
                {filteredPayments.map((payment) => {
                  const badge = getStatusBadge(payment.status);

                  return (
                    <tr key={payment.id || payment.reference} className="hover:bg-slate-50">
                      <td className="px-4 py-4 text-slate-900">{payment.formation}</td>
                      <td className="px-4 py-4 text-slate-700">{currency(payment.amount, payment.currency)}</td>
                      <td className="px-4 py-4 text-slate-700">{formatDate(payment.date)}</td>
                      <td className="px-4 py-4 text-slate-700">{payment.method}</td>
                      <td className="px-4 py-4 text-slate-700">{payment.reference}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}>
                          {badge.label}
                        </span>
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
