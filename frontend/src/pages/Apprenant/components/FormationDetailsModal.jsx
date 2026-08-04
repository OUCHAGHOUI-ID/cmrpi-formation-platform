import { X, Clock, BarChart3, MapPin } from 'lucide-react';

export default function FormationDetailsModal({ formation, session, open, onClose }) {
  if (!open || !formation) return null;

  const category = formation.category_name || formation.category || 'Général';
  const duration = formation.duration || 'N/A';
  const level = formation.level || 'Intermédiaire';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-3xl overflow-hidden rounded-[2rem] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">Détails de la formation</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">{formation.title || 'Formation'}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-700 transition hover:bg-slate-200"
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div className="grid gap-4 lg:grid-cols-[1.4fr_0.9fr]">
            <div className="space-y-4">
              <img
                src={formation.image || 'https://images.unsplash.com/photo-1496317899792-9d7dbcd928a1?auto=format&fit=crop&w=1200&q=80'}
                alt={formation.title || 'Formation'}
                className="h-[320px] w-full rounded-[1.5rem] object-cover"
              />
              <div className="space-y-3 rounded-[1.75rem] border border-slate-200/80 bg-slate-50 p-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-700">{category}</span>
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-blue-700">{level}</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-slate-600">
                  <Clock size={16} />
                  <span>{duration}</span>
                </div>
                {session && (
                  <div className="flex items-center gap-3 text-sm text-slate-600">
                    <MapPin size={16} />
                    <span>{session.session_name || 'Session associée'}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-5">
              <div className="rounded-[1.75rem] border border-slate-200/80 bg-slate-50 p-5">
                <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Résumé</h3>
                <p className="mt-3 text-sm leading-7 text-slate-700">{formation.description || 'Aucune description disponible pour cette formation.'}</p>
              </div>
              <div className="space-y-4 rounded-[1.75rem] border border-slate-200/80 bg-slate-50 p-5">
                <h3 className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Informations</h3>
                <div className="space-y-3 text-sm text-slate-700">
                  <div className="flex items-center justify-between">
                    <span>Durée</span>
                    <span className="font-semibold text-slate-900">{duration}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Niveau</span>
                    <span className="font-semibold text-slate-900">{level}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Catégorie</span>
                    <span className="font-semibold text-slate-900">{category}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
