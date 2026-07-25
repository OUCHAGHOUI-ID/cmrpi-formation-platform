import { X } from 'lucide-react';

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

export default function SessionDetailsModal({ isOpen, onClose, session, formation }) {
  if (!isOpen || !session) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-3xl rounded-[2rem] border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-700">Détail de la session</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">{formation?.title || session.formation_name || 'Session'}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <div className="mt-6 space-y-6 text-sm text-slate-700">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Description de la formation</p>
            <p className="mt-1 leading-6">{formation?.description || '—'}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Formation</p>
              <p className="mt-1 font-medium text-slate-900">{formation?.title || '—'}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Lieu</p>
              <p className="mt-1 font-medium text-slate-900">{session.session_name || '—'}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Date de début</p>
              <p className="mt-1 font-medium text-slate-900">{formatDate(session.start_date)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Date de fin</p>
              <p className="mt-1 font-medium text-slate-900">{formatDate(session.end_date)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Capacité</p>
              <p className="mt-1 font-medium text-slate-900">{session.max_places ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Places disponibles</p>
              <p className="mt-1 font-medium text-slate-900">{session.available_places ?? '—'}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Statut</p>
              <p className="mt-1 font-medium text-slate-900">{session.status || '—'}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Création</p>
              <p className="mt-1 font-medium text-slate-900">{formatDate(session.created_at)}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Modification</p>
              <p className="mt-1 font-medium text-slate-900">{formatDate(session.updated_at)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
