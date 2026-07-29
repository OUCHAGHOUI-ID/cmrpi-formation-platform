import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, Edit3, Loader2, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminHeader from './components/AdminHeader';
import paymentService from '../../services/payment.service';
import usePayments from '../../hooks/usePayments';

const statusSchema = z.object({
  status: z.string().min(1, 'Le statut est requis.'),
  amount: z.number().min(0, 'Montant invalide').optional(),
  method: z.string().optional(),
  reference: z.string().optional(),
});

function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function currency(value) {
  if (value == null) return '-';
  return `${Number(value).toLocaleString('fr-FR')} MAD`;
}

function getStatusBadge(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'validé' || s === 'valide' || s === 'valide') return { label: 'Validé', className: 'bg-emerald-100 text-emerald-700' };
  if (s === 'en attente' || s === 'pending') return { label: 'En attente', className: 'bg-orange-100 text-orange-700' };
  if (s === 'refusé' || s === 'refused') return { label: 'Refusé', className: 'bg-rose-100 text-rose-700' };
  return { label: status || '-', className: 'bg-slate-100 text-slate-700' };
}

function EditPaymentModal({ isOpen, payment, onClose, onSubmit, isSaving }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(statusSchema),
    defaultValues: {
      status: payment?.status || '',
      amount: payment?.amount || undefined,
      method: payment?.method || '',
      reference: payment?.reference || '',
    },
  });

  useEffect(() => {
    if (payment) {
      reset({
        status: payment.status || '',
        amount: payment.amount || undefined,
        method: payment.method || '',
        reference: payment.reference || '',
      });
    }
  }, [payment, reset]);

  if (!isOpen || !payment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-md rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Modifier le paiement</p>
          <h2 className="text-2xl font-semibold text-slate-950">Détails du paiement</h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Formation</label>
            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900">{payment.formation || '-'}</div>
          </div>

          <div>
            <label htmlFor="amount" className="mb-2 block text-sm font-semibold text-slate-700">Montant</label>
            <input id="amount" type="number" step="0.01" {...register('amount', { valueAsNumber: true })} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
            {errors.amount ? <p className="mt-2 text-sm text-rose-600">{errors.amount.message}</p> : null}
          </div>

          <div>
            <label htmlFor="method" className="mb-2 block text-sm font-semibold text-slate-700">Méthode</label>
            <input id="method" {...register('method')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
          </div>

          <div>
            <label htmlFor="reference" className="mb-2 block text-sm font-semibold text-slate-700">Référence</label>
            <input id="reference" {...register('reference')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
          </div>

          <div>
            <label htmlFor="status" className="mb-2 block text-sm font-semibold text-slate-700">Statut</label>
            <select id="status" {...register('status')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none">
              <option value="">Choisir un statut</option>
              <option value="En attente">En attente</option>
              <option value="Validé">Validé</option>
              <option value="Refusé">Refusé</option>
            </select>
            {errors.status ? <p className="mt-2 text-sm text-rose-600">{errors.status.message}</p> : null}
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Annuler</button>
            <button type="submit" disabled={isSaving} className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeletePaymentDialog({ isOpen, payment, onClose, onConfirm, isDeleting }) {
  if (!isOpen || !payment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-md rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-600">Suppression</p>
          <h2 className="text-2xl font-semibold text-slate-950">Supprimer le paiement ?</h2>
          <p className="text-sm leading-6 text-slate-600">Êtes-vous sûr de vouloir supprimer ce paiement ?</p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Annuler</button>
          <button type="button" onClick={onConfirm} disabled={isDeleting} className="inline-flex items-center justify-center rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white">{isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Supprimer</button>
        </div>
      </div>
    </div>
  );
}

export default function PaymentsPage() {
  const [isMutating, setIsMutating] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { payments: _payments, isLoading, error, search, setSearch, fetchPayments, stats, filtered } = usePayments();

  const handleValidate = async (payment) => {
    setIsMutating(true);
    try {
      await paymentService.updatePayment(payment.id, { status: 'Validé' });
      toast.success('Paiement validé avec succès.');
      await fetchPayments();
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Erreur lors de la validation.';
      toast.error(message);
    } finally {
      setIsMutating(false);
    }
  };

  const handleOpenEdit = (payment) => {
    setSelectedPayment(payment);
    setIsEditOpen(true);
  };

  const handleOpenDelete = (payment) => {
    setSelectedPayment(payment);
    setIsDeleteOpen(true);
  };

  const handleEditSubmit = async (values) => {
    if (!selectedPayment) return;
    setIsMutating(true);
    try {
      const payload = {
        status: values.status,
        amount: values.amount,
        method: values.method,
        reference: values.reference,
      };
      await paymentService.updatePayment(selectedPayment.id, payload);
      toast.success('Paiement modifié avec succès.');
      setIsEditOpen(false);
      setSelectedPayment(null);
      await fetchPayments();
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Erreur lors de la modification.';
      toast.error(message);
    } finally {
      setIsMutating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedPayment) return;
    setIsMutating(true);
    try {
      await paymentService.deletePayment(selectedPayment.id);
      toast.success('Paiement supprimé avec succès.');
      setIsDeleteOpen(false);
      setSelectedPayment(null);
      await fetchPayments();
    } catch (err) {
      const message = err.response?.data?.message || err.message || 'Erreur lors de la suppression.';
      toast.error(message);
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold text-slate-950">Gestion des paiements</h1>
          <p className="text-sm text-slate-500">Statistiques des paiements</p>
        </div>

        <div className="w-full max-w-md">
          <label htmlFor="search" className="sr-only">Rechercher</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input id="search" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher..." className="w-full rounded-3xl border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm text-slate-900 outline-none" />
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Total encaissé</p>
          <p className="text-3xl font-semibold text-slate-950">{currency(stats.totalEncaisse)}</p>
          <p className="text-xs text-slate-500">Somme des paiements validés</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">Paiements validés</p>
          <p className="text-3xl font-semibold text-slate-950">{stats.validatedCount}</p>
          <p className="text-xs text-slate-500">Nombre de paiements validés</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm uppercase tracking-[0.2em] text-slate-500">En attente</p>
          <p className="text-3xl font-semibold text-slate-950">{stats.pendingCount}</p>
          <p className="text-xs text-slate-500">Paiements en attente</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-4xl border border-slate-200 bg-white p-6 shadow-sm">
        {error ? (
          <div className="mb-6 rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
        ) : null}

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex animate-pulse items-center gap-4 rounded-3xl bg-slate-100 px-4 py-5">
                <div className="h-12 w-12 rounded-full bg-slate-200" />
                <div className="grid flex-1 gap-3 md:grid-cols-4">
                  <div className="h-4 w-full rounded-full bg-slate-200" />
                  <div className="h-4 w-full rounded-full bg-slate-200" />
                  <div className="h-4 w-full rounded-full bg-slate-200" />
                  <div className="h-4 w-full rounded-full bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-10 text-center">
            <p className="text-xl font-semibold text-slate-900">Aucun paiement trouvé</p>
            <p className="mt-2 text-sm text-slate-600">Aucun paiement disponible ou ne correspondant pas à votre recherche.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-[0.24em] text-slate-500">
                <tr>
                  <th className="px-4 py-4">Formation</th>
                  <th className="px-4 py-4">Apprenant</th>
                  <th className="px-4 py-4">Email</th>
                  <th className="px-4 py-4">Montant</th>
                  <th className="px-4 py-4">Date</th>
                  <th className="px-4 py-4">Méthode</th>
                  <th className="px-4 py-4">Référence</th>
                  <th className="px-4 py-4">Statut</th>
                  <th className="px-4 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtered.map((p) => {
                  const badge = getStatusBadge(p.status);
                  const isPending = String(p.status || '').toLowerCase() === 'en attente' || String(p.status || '').toLowerCase() === 'pending';

                  return (
                    <tr key={p.id || p.reference} className="hover:bg-slate-50">
                      <td className="px-4 py-4 text-slate-700">{p.formation}</td>
                      <td className="px-4 py-4 text-slate-700">{p.learner}</td>
                      <td className="px-4 py-4 text-slate-700">{p.email}</td>
                      <td className="px-4 py-4 text-slate-700">{currency(p.amount)}</td>
                      <td className="px-4 py-4 text-slate-700">{formatDate(p.date)}</td>
                      <td className="px-4 py-4 text-slate-700">{p.method}</td>
                      <td className="px-4 py-4 text-slate-700">{p.reference}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}>{badge.label}</span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          {isPending ? (
                            <button type="button" onClick={() => handleValidate(p)} disabled={isMutating} className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700"> <Check size={14} /> Valider</button>
                          ) : null}

                          <button type="button" onClick={() => handleOpenEdit(p)} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"> <Edit3 size={14} /> </button>

                          <button type="button" onClick={() => handleOpenDelete(p)} className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"> <Trash2 size={14} /> </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <EditPaymentModal isOpen={isEditOpen} payment={selectedPayment} onClose={() => { setIsEditOpen(false); setSelectedPayment(null); }} onSubmit={handleEditSubmit} isSaving={isMutating} />
      <DeletePaymentDialog isOpen={isDeleteOpen} payment={selectedPayment} onClose={() => { setIsDeleteOpen(false); setSelectedPayment(null); }} onConfirm={handleConfirmDelete} isDeleting={isMutating} />
    </div>
  );
}
