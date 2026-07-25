import { AlertTriangle, X } from 'lucide-react';

export default function DeleteCategoryDialog({ isOpen, onClose, onConfirm, category, isLoading }) {
  if (!isOpen || !category) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-[2rem] border border-slate-200/80 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 p-6">
          <h2 className="text-xl font-semibold text-slate-950">Confirmer la suppression</h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full hover:bg-slate-100"
            disabled={isLoading}
          >
            <X size={20} />
          </button>
        </div>

        {/* Contenu */}
        <div className="space-y-6 p-6">
          <div className="flex gap-4">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <AlertTriangle size={24} />
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-slate-950">Êtes-vous sûr ?</p>
              <p className="text-sm text-slate-500">
                Cette action est irréversible. Êtes-vous sûr de vouloir supprimer la catégorie <strong>{category.name}</strong> ?
              </p>
            </div>
          </div>

          {/* Avertissement */}
          <div className="rounded-lg bg-orange-50 p-3 text-xs text-orange-700">
            Si cette catégorie contient des formations, elles devront être réassignées à une autre catégorie avant la suppression.
          </div>

          {/* Boutons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              disabled={isLoading}
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? 'Suppression...' : 'Supprimer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
