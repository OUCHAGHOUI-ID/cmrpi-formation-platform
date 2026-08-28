import { useEffect, useState } from 'react';
import { Check, Clock, Loader2, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import bankTransferService from '../../services/bankTransfer.service';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

const currency = (value) => {
  if (value == null || value === '') return '—';
  return `${Number(value).toLocaleString('fr-FR')} MAD`;
};

const getStatusBadge = (status) => {
  const s = String(status || '').toLowerCase().trim();
  if (s === 'validated' || s === 'validé' || s === 'valide') {
    return { label: 'Validé', className: 'bg-emerald-100 text-emerald-700' };
  }
  if (s === 'pending' || s === 'en attente') {
    return { label: 'En attente', className: 'bg-amber-100 text-amber-700' };
  }
  if (s === 'rejected' || s === 'refusé') {
    return { label: 'Refusé', className: 'bg-rose-100 text-rose-700' };
  }
  return { label: status || '—', className: 'bg-slate-100 text-slate-700' };
};

function BankTransferDetailModal({
  isOpen, transfer, onClose, onValidate, onReject, isProcessing,
}) {
  if (!isOpen || !transfer) return null;

  const status = getStatusBadge(transfer.status);
  const isPending = String(transfer.status || '').toLowerCase().trim() === 'pending';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="space-y-3 mb-6">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Détails du virement</p>
          <h2 className="text-2xl font-semibold text-slate-950">Demande de virement bancaire</h2>
        </div>

        <div className="space-y-4 mb-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Référence</p>
            <p className="mt-2 font-semibold text-slate-950">{transfer.reference || '—'}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Utilisateur</p>
              <p className="mt-2 font-semibold text-slate-950">{transfer.first_name || '—'} {transfer.last_name || ''}</p>
              <p className="mt-1 text-sm text-slate-600">{transfer.email || '—'}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Formation</p>
              <p className="mt-2 font-semibold text-slate-950">{transfer.formation_title || '—'}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Montant</p>
              <p className="mt-2 text-lg font-semibold text-slate-950">{currency(transfer.amount)}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Date de demande</p>
              <p className="mt-2 font-semibold text-slate-950">{formatDate(transfer.created_at)}</p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Statut</p>
            <div className={`mt-2 inline-flex rounded-full px-3 py-1 text-sm font-semibold ${status.className}`}>
              {status.label}
            </div>
          </div>

          {transfer.admin_note && (
            <div className="rounded-2xl border border-slate-200 bg-blue-50 p-4">
              <p className="text-xs uppercase tracking-[0.14em] text-slate-500">Note administrative</p>
              <p className="mt-2 text-sm text-slate-700">{transfer.admin_note}</p>
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end border-t border-slate-200 pt-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Fermer
          </button>

          {isPending && (
            <>
              <button
                type="button"
                onClick={() => onReject(transfer.id)}
                disabled={isProcessing}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <X size={18} />}
                Refuser
              </button>

              <button
                type="button"
                onClick={() => onValidate(transfer.id)}
                disabled={isProcessing}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check size={18} />}
                Valider
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function ConfirmationDialog({
  isOpen, title, message, onConfirm, onCancel, confirmText, isDangerous, isProcessing,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-md rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <p className={`text-sm font-semibold uppercase tracking-[0.24em] ${isDangerous ? 'text-rose-600' : 'text-slate-500'}`}>
          {title}
        </p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-950">{message}</h2>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Annuler
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isProcessing}
            className={`inline-flex items-center justify-center rounded-2xl px-4 py-3 text-sm font-semibold text-white transition ${
              isDangerous
                ? 'bg-rose-600 hover:bg-rose-700 disabled:opacity-60'
                : 'bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60'
            } disabled:cursor-not-allowed`}
          >
            {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BankTransfersAdminPage() {
  const [transfers, setTransfers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTransfer, setSelectedTransfer] = useState(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchTransfers = async () => {
    setIsLoading(true);
    setError('');

    try {
      const data = await bankTransferService.getAllBankTransfers();
      setTransfers(data);
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Impossible de charger les virements.';
      setError(message);
      toast.error(message);
      setTransfers([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransfers();
  }, []);

  const filteredTransfers = transfers.filter((transfer) => {
    const searchLower = search.toLowerCase();
    const matchesSearch =
      (transfer.reference || '').toLowerCase().includes(searchLower)
      || (transfer.first_name || '').toLowerCase().includes(searchLower)
      || (transfer.last_name || '').toLowerCase().includes(searchLower)
      || (transfer.email || '').toLowerCase().includes(searchLower)
      || (transfer.formation_title || '').toLowerCase().includes(searchLower);

    if (statusFilter !== 'all') {
      const transferStatus = String(transfer.status || '').toLowerCase().trim();
      const filterStatus = statusFilter.toLowerCase().trim();
      return matchesSearch && transferStatus === filterStatus;
    }

    return matchesSearch;
  });

  const handleOpenDetail = (transfer) => {
    setSelectedTransfer(transfer);
    setDetailModalOpen(true);
  };

  const handleCloseDetail = () => {
    setDetailModalOpen(false);
    setSelectedTransfer(null);
  };

  const handleValidate = (transferId) => {
    setConfirmAction({ type: 'validate', id: transferId });
    setConfirmModalOpen(true);
  };

  const handleReject = (transferId) => {
    setConfirmAction({ type: 'reject', id: transferId });
    setConfirmModalOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!confirmAction) return;

    setIsProcessing(true);
    try {
      if (confirmAction.type === 'validate') {
        await bankTransferService.validateBankTransfer(confirmAction.id);
        toast.success('Le virement a été validé avec succès.');
      } else if (confirmAction.type === 'reject') {
        await bankTransferService.rejectBankTransfer(confirmAction.id);
        toast.success('Le virement a été refusé.');
      }

      setConfirmModalOpen(false);
      setConfirmAction(null);
      handleCloseDetail();
      await fetchTransfers();
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Une erreur est survenue.';
      toast.error(message);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Gestion des paiements</p>
        <h1 className="text-4xl font-semibold text-slate-950">Virements bancaires</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-slate-300">Total</p>
              <p className="mt-2 text-2xl font-semibold">{transfers.length}</p>
            </div>
            <Clock className="h-8 w-8 text-amber-400" />
          </div>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-amber-500 to-amber-600 p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-amber-100">En attente</p>
              <p className="mt-2 text-2xl font-semibold">
                {transfers.filter((t) => String(t.status || '').toLowerCase().trim() === 'pending').length}
              </p>
            </div>
            <Clock className="h-8 w-8 text-white" />
          </div>
        </div>

        <div className="rounded-3xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-emerald-100">Validés</p>
              <p className="mt-2 text-2xl font-semibold">
                {transfers.filter((t) => String(t.status || '').toLowerCase().trim() === 'validated').length}
              </p>
            </div>
            <Check className="h-8 w-8 text-white" />
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <div className="relative">
            <label htmlFor="search" className="sr-only">Rechercher</label>
            <div className="relative rounded-2xl border border-slate-200/80 bg-white px-4 py-3">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                id="search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par référence, utilisateur ou formation..."
                className="w-full bg-transparent pl-11 text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none"
          >
            <option value="all">Tous les statuts</option>
            <option value="pending">En attente</option>
            <option value="validated">Validé</option>
            <option value="rejected">Refusé</option>
          </select>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        )}

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 py-12 text-slate-600">
            <Loader2 className="h-5 w-5 animate-spin" />
            Chargement des virements...
          </div>
        ) : filteredTransfers.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-12 text-center">
            <p className="text-sm font-semibold text-slate-700">Aucun virement trouvé.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="px-4 py-3 font-semibold text-slate-700">Référence</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Utilisateur</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Formation</th>
                  <th className="px-4 py-3 font-semibold text-slate-700 text-right">Montant</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Date</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Statut</th>
                  <th className="px-4 py-3 font-semibold text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransfers.map((transfer) => {
                  const status = getStatusBadge(transfer.status);
                  return (
                    <tr key={transfer.id} className="border-b border-slate-200 hover:bg-slate-50 transition">
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-950">
                        {transfer.reference || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-slate-950 font-medium">
                          {transfer.first_name || '—'} {transfer.last_name || ''}
                        </div>
                        <div className="text-xs text-slate-500">{transfer.email || '—'}</div>
                      </td>
                      <td className="px-4 py-3 text-slate-950">{transfer.formation_title || '—'}</td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-950">{currency(transfer.amount)}</td>
                      <td className="px-4 py-3 text-slate-600">{formatDate(transfer.created_at)}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => handleOpenDetail(transfer)}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          Détail
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <BankTransferDetailModal
        isOpen={detailModalOpen}
        transfer={selectedTransfer}
        onClose={handleCloseDetail}
        onValidate={handleValidate}
        onReject={handleReject}
        isProcessing={isProcessing}
      />

      <ConfirmationDialog
        isOpen={confirmModalOpen}
        title={confirmAction?.type === 'validate' ? 'Validation' : 'Refus'}
        message={
          confirmAction?.type === 'validate'
            ? 'Êtes-vous sûr de vouloir valider ce virement bancaire ?'
            : 'Êtes-vous sûr de vouloir refuser ce virement bancaire ?'
        }
        isDangerous={confirmAction?.type === 'reject'}
        confirmText={confirmAction?.type === 'validate' ? 'Valider' : 'Refuser'}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmModalOpen(false)}
        isProcessing={isProcessing}
      />
    </div>
  );
}
