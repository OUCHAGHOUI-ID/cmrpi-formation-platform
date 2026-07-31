import { Clock, BarChart3 } from 'lucide-react';

export default function FormationCard({ formation, session, progress = 0, onView, onSession }) {
  const imageUrl = formation.image || 'https://images.unsplash.com/photo-1496317899792-9d7dbcd928a1?auto=format&fit=crop&w=1200&q=80';
  const category = formation.category_name || formation.category || 'Général';
  const level = formation.level || 'Intermédiaire';
  const duration = formation.duration || 'N/A';
  const progressValue = Math.min(100, Math.max(0, Number(progress) || 0));

  return (
    <article className="group overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-sm shadow-slate-200/40 transition duration-300 hover:-translate-y-0.5">
      <div className="relative overflow-hidden">
        <img
          src={imageUrl}
          alt={formation.title || 'Formation'}
          className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute right-4 top-4 rounded-full bg-slate-950/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-white shadow-lg shadow-slate-950/20">
          Actif
        </span>
      </div>

      <div className="space-y-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full border border-slate-200/80 bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-600">
            {category}
          </span>
        </div>

        <div className="space-y-2">
          <h2 className="text-xl font-semibold text-slate-950">{formation.title || 'Titre de la formation'}</h2>
          <p className="max-h-14 overflow-hidden text-sm leading-6 text-slate-600">{formation.description || 'Description courte de la formation.'}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-2 rounded-3xl bg-slate-100 px-4 py-3 text-sm text-slate-700">
            <Clock size={16} />
            <span>{duration}</span>
          </div>
          <div className="flex items-center gap-2 rounded-3xl bg-slate-100 px-4 py-3 text-sm text-slate-700">
            <BarChart3 size={16} />
            <span>{level}</span>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm text-slate-500">
            <span>Progression</span>
            <span className="font-semibold text-slate-900">{progressValue}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-blue-700 transition-all duration-300" style={{ width: `${progressValue}%` }} />
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onView}
            className="inline-flex flex-1 items-center justify-center rounded-3xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Voir
          </button>
          <button
            type="button"
            onClick={onSession}
            disabled={!session}
            className="inline-flex flex-1 items-center justify-center rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Session
          </button>
        </div>
      </div>
    </article>
  );
}
