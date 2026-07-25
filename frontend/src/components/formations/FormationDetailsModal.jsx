import { X } from 'lucide-react';

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

export default function FormationDetailsModal({ isOpen, onClose, formation }) {
  if (!isOpen || !formation) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-3xl rounded-[2rem] border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-700">Détail de la formation</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">{formation.title}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[220px_1fr]">
          <div>
            {formation.image ? (
              <img src={formation.image} alt={formation.title} className="h-56 w-full rounded-[1.5rem] object-cover shadow-sm" />
            ) : (
              <div className="flex h-56 w-full items-center justify-center rounded-[1.5rem] border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-400">
                Aucune image
              </div>
            )}
          </div>
          <div className="space-y-4 text-sm text-slate-700">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Description</p>
              <p className="mt-1 leading-6">{formation.description || '—'}</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Catégorie</p>
                <p className="mt-1 font-medium text-slate-900">{formation.category_name || '—'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Prix</p>
                <p className="mt-1 font-medium text-slate-900">{formation.price ? `${formation.price.toLocaleString('fr-FR')} MAD` : 'Gratuit'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Niveau</p>
                <p className="mt-1 font-medium text-slate-900">{formation.level || '—'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Durée</p>
                <p className="mt-1 font-medium text-slate-900">{formation.duration || '—'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Statut</p>
                <p className="mt-1 font-medium text-slate-900">{formation.status || 'Disponible'}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Création</p>
                <p className="mt-1 font-medium text-slate-900">{formatDate(formation.created_at)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Modification</p>
                <p className="mt-1 font-medium text-slate-900">{formatDate(formation.updated_at)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
