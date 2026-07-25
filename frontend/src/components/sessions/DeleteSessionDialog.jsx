import { Loader2 } from 'lucide-react';

export default function DeleteSessionDialog({ isOpen, onClose, onConfirm, session, isLoading }) {
  if (!isOpen || !session) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-md rounded-[2rem] border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-600">Suppression</p>
          <h2 className="text-2xl font-semibold text-slate-950">Supprimer la session ?</h2>
          <p className="text-sm leading-6 text-slate-600">
            Êtes-vous sûr de vouloir supprimer cette session ? Cette action est irréversible.
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[1.25rem] border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="inline-flex items-center justify-center rounded-[1.25rem] bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-70"
          >
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}
