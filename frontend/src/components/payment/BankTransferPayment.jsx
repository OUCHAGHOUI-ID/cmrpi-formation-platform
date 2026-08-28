import { Building2, CheckCircle2, Copy, Landmark, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useParametres } from '../../context/useParametres';
import { getBankTransferStatus } from './bankTransfer.utils';

export default function BankTransferPayment({
  amount,
  formation,
  transfer,
  error,
  isSubmitting,
  onSubmit,
}) {
  const { parametres } = useParametres();

  const bankDetails = [
    { label: 'Banque', value: parametres?.bank_name || '' },
    { label: 'Titulaire du compte', value: parametres?.bank_account_holder || '' },
    { label: 'RIB', value: parametres?.rib || '' },
    { label: 'IBAN', value: parametres?.iban || '' },
    { label: 'BIC / SWIFT', value: parametres?.bic_swift || '' },
  ];

  const hasBankData = bankDetails.some((detail) => String(detail.value || '').trim().length > 0);

  const copyReference = async () => {
    if (!transfer?.reference) return;

    try {
      await navigator.clipboard.writeText(transfer.reference);
      toast.success('Référence copiée.');
    } catch {
      toast.error('Impossible de copier la référence.');
    }
  };

  if (transfer) {
    const status = getBankTransferStatus(transfer.status);

    return (
      <div className="space-y-5 rounded-[2rem] border border-amber-200 bg-amber-50 p-6">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <CheckCircle2 size={22} />
          </span>
          <div>
            <p className="text-lg font-semibold text-slate-950">Demande de virement enregistrée</p>
            <p className="mt-1 text-sm leading-6 text-slate-700">
              Votre virement est en attente de validation par l’administration.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <SummaryItem label="Formation" value={formation || '—'} />
          <SummaryItem label="Montant" value={`${Number(transfer.amount || amount).toLocaleString('fr-FR')} ${transfer.currency || 'MAD'}`} />
          <SummaryItem label="Référence" value={transfer.reference || '—'} />
        </div>

        <div className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold ${status.className}`}>
          <span>Statut</span>
          <span>{status.label}</span>
        </div>

        {transfer.reference && (
          <button type="button" onClick={copyReference} className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50">
            <Copy size={17} />
            Copier la référence
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 rounded-[2rem] border border-slate-200 bg-white p-6 sm:p-8">
      {error ? <p className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</p> : null}
      <div className="flex items-start gap-3">
        <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
          <Landmark size={22} />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-slate-950">Paiement par virement bancaire</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">Effectuez votre virement bancaire en utilisant les coordonnées ci-dessous.</p>
        </div>
      </div>

      {hasBankData ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {bankDetails.map((detail) => (
            <div key={detail.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:last:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{detail.label}</p>
              <p className="mt-2 break-words text-sm font-semibold text-slate-950">{detail.value || 'Non renseigné'}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-800">
          Les coordonnées bancaires ne sont pas encore disponibles. Veuillez contacter l'administration.
        </div>
      )}

      <div className="flex items-center justify-between gap-4 rounded-2xl bg-blue-50 px-4 py-4">
        <span className="text-sm font-medium text-slate-700">Montant à régler</span>
        <span className="text-xl font-bold text-[#142A61]">{Number(amount).toLocaleString('fr-FR')} MAD</span>
      </div>

      <button type="button" onClick={onSubmit} disabled={isSubmitting || !hasBankData} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#142A61] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#1F4380] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-600">
        {isSubmitting ? <><Loader2 size={18} className="animate-spin" /> Enregistrement du virement...</> : <><Building2 size={18} /> J’ai effectué le virement</>}
      </button>

      <p className="text-xs leading-5 text-slate-500">L’administration vérifiera la réception du virement avant de confirmer votre paiement.</p>
    </div>
  );
}

function SummaryItem({ label, value }) {
  return (
    <div className="rounded-2xl bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <p className="mt-2 break-words text-sm font-semibold text-slate-950">{value}</p>
    </div>
  );
}
