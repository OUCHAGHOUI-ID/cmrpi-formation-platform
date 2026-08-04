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

const getStatusInfo = (registrationStatus, sessionStatus) => {
  const normalized = (registrationStatus || sessionStatus || '').toString().toLowerCase();
  if (normalized.includes('annul')) {
    return { label: registrationStatus || 'Annulée', className: 'bg-rose-100 text-rose-700' };
  }
  if (normalized.includes('attente')) {
    return { label: registrationStatus || 'En attente', className: 'bg-amber-100 text-amber-700' };
  }
  if (normalized.includes('confirm')) {
    return { label: registrationStatus || 'Confirmée', className: 'bg-emerald-100 text-emerald-700' };
  }
  if (normalized.includes('term')) {
    return { label: registrationStatus || 'Terminée', className: 'bg-slate-100 text-slate-600' };
  }
  if (normalized.includes('ouverte') || normalized.includes('open')) {
    return { label: registrationStatus || 'Ouverte', className: 'bg-emerald-100 text-emerald-700' };
  }
  if (normalized.includes('complète') || normalized.includes('complete') || normalized.includes('completee')) {
    return { label: registrationStatus || 'Complète', className: 'bg-violet-100 text-violet-700' };
  }
  return { label: registrationStatus || 'Inscrite', className: 'bg-slate-100 text-slate-600' };
};

export default function SessionRow({ session, onView }) {
  const statusInfo = useMemo(
    () => getStatusInfo(session.status || session.session_status, session.status || session.session_status),
    [session.status, session.session_status]
  );
  const totalPlaces = Number(session.max_places ?? 0);
  const remainingPlaces = Number(session.available_places ?? 0);
  const progress = totalPlaces > 0 ? Math.round(((totalPlaces - remainingPlaces) / totalPlaces) * 100) : 0;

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
          onClick={onView}
          className="inline-flex items-center justify-center rounded-3xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Voir détails
        </button>
      </td>
    </tr>
  );
}
