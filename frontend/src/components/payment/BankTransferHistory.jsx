import { Clock3, Landmark, RefreshCcw } from 'lucide-react';
import { getBankTransferStatus } from './bankTransfer.utils';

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

export default function BankTransferHistory({ transfers, isLoading, error, onRefresh }) {
  return (
    <section className="space-y-5 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-slate-500">Historique</p>
          <h2 className="text-2xl font-semibold text-slate-950">Mes virements bancaires</h2>
        </div>
        <button type="button" onClick={onRefresh} disabled={isLoading} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60">
          <RefreshCcw size={17} className={isLoading ? 'animate-spin' : ''} />
          Actualiser
        </button>
      </div>

      {error ? <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p> : null}

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-2xl bg-slate-50 p-8 text-sm text-slate-600">
          <RefreshCcw size={18} className="animate-spin" /> Chargement de vos virements...
        </div>
      ) : transfers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center">
          <Landmark className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-700">Aucun virement bancaire enregistré.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {transfers.map((transfer) => {
            const status = getBankTransferStatus(transfer.status);
            return (
              <article key={transfer.id} className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 md:grid-cols-[1.5fr_1fr_1fr_auto] md:items-center">
                <div>
                  <p className="text-sm font-semibold text-slate-950">{transfer.formation_title || 'Formation CMRPI'}</p>
                  <p className="mt-1 break-all text-xs text-slate-500">Référence : {transfer.reference || '—'}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-slate-500">Montant</p>
                  <p className="mt-1 text-sm font-semibold text-slate-950">{Number(transfer.amount || 0).toLocaleString('fr-FR')} {transfer.currency || 'MAD'}</p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.12em] text-slate-500">Date</p>
                  <p className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-slate-950"><Clock3 size={15} /> {formatDate(transfer.created_at)}</p>
                </div>
                <span className={`inline-flex w-fit items-center rounded-full border px-3 py-1.5 text-xs font-semibold ${status.className}`}>{status.label}</span>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
