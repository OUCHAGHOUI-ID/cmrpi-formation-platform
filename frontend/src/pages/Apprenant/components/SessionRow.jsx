import { format } from 'date-fns';
import { useMemo } from 'react';

const formatDate = (value) => {
  if (!value) return '-';
  try {
    return format(new Date(value), 'dd/MM/yyyy');
  } catch {
    return String(value);
  }
};

const getStatusInfo = (status) => {
  const normalized = (status || '').toString().toLowerCase();
  if (normalized.includes('ouverte') || normalized.includes('open')) {
    return { label: 'Ouverte', className: 'bg-emerald-100 text-emerald-700' };
  }
  if (normalized.includes('complète') || normalized.includes('complete') || normalized.includes('completee')) {
    return { label: 'Complète', className: 'bg-violet-100 text-violet-700' };
  }
  return { label: 'Terminée', className: 'bg-slate-100 text-slate-600' };
};

export default function SessionRow({ session, onView, onRegister }) {
  const statusInfo = useMemo(() => getStatusInfo(session.status), [session.status]);
  const totalPlaces = Number(session.max_places ?? 0);
  const remainingPlaces = Number(session.available_places ?? 0);
  const progress = totalPlaces > 0 ? Math.round(((totalPlaces - remainingPlaces) / totalPlaces) * 100) : 0;
  const actionLabel = useMemo(() => {
    if (statusInfo.label === 'Ouverte') return "S'inscrire";
    if (statusInfo.label === 'Complète') return 'Indisponible';
    return 'Terminée';
  }, [statusInfo]);
  const isActionDisabled = statusInfo.label !== 'Ouverte';

  return (
    <tr className="border-b border-slate-200 last:border-b-0">
      <td className="px-4 py-4 align-top text-sm text-slate-900">
        <button type="button" onClick={onView} className="text-left font-semibold text-slate-950 transition hover:text-slate-700">
          {session.formation_title || session.formation?.title || 'Formation inconnue'}
        </button>
      </td>
      <td className="px-4 py-4 align-top text-sm text-slate-600">{formatDate(session.start_date)}</td>
      <td className="px-4 py-4 align-top text-sm text-slate-600">{formatDate(session.end_date)}</td>
      <td className="px-4 py-4 align-top text-sm text-slate-600">
        <div className="flex flex-col gap-2">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-blue-700 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <div className="text-xs text-slate-500">{remainingPlaces}/{totalPlaces}</div>
        </div>
      </td>
      <td className="px-4 py-4 align-top">
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusInfo.className}`}>
          {statusInfo.label}
        </span>
      </td>
      <td className="px-4 py-4 align-top">
        <button
          type="button"
          onClick={onRegister}
          disabled={isActionDisabled}
          className={`inline-flex items-center justify-center rounded-3xl px-4 py-2 text-sm font-semibold transition ${
            isActionDisabled
              ? 'cursor-not-allowed bg-slate-100 text-slate-500'
              : 'bg-slate-950 text-white hover:bg-slate-800'
          }`}
        >
          {actionLabel}
        </button>
      </td>
    </tr>
  );
}
