import { Eye, Pencil, Trash2 } from 'lucide-react';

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

const parseDateOnly = (value) => {
  if (!value) return null;
  const parts = String(value).split('-');
  if (parts.length !== 3) return null;
  const [year, month, day] = parts.map(Number);
  if (![year, month, day].every(Number.isFinite)) return null;
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return null;
  date.setHours(0, 0, 0, 0);
  return date;
};

const getDisplaySessionStatus = (session) => {
  const rawStatus = String(session?.status || '').trim();
  if (rawStatus.toLowerCase() === 'annulée') {
    return 'Annulée';
  }

  const endDate = parseDateOnly(session?.end_date);
  const startDate = parseDateOnly(session?.start_date);
  if (!endDate) {
    return rawStatus || '—';
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (endDate < today) {
    return 'Terminée';
  }

  if (endDate.getTime() === today.getTime()) {
    return "Se termine aujourd'hui";
  }

  if (startDate && startDate > today) {
    return 'À venir';
  }

  return 'En cours';
};

const getStatusBadgeClass = (status) => {
  switch (String(status).toLowerCase()) {
    case 'ouverte':
    case 'à venir':
      return 'bg-emerald-100 text-emerald-700';
    case 'en cours':
      return 'bg-blue-100 text-blue-700';
    case "se termine aujourd'hui":
      return 'bg-amber-100 text-amber-700';
    case 'terminée':
      return 'bg-slate-100 text-slate-700';
    case 'annulée':
      return 'bg-rose-100 text-rose-700';
    default:
      return 'bg-slate-100 text-slate-700';
  }
};

export default function SessionRow({ session, onView, onEdit, onDelete }) {
  const displayStatus = getDisplaySessionStatus(session);

  return (
    <tr className="border-t border-slate-200/80 bg-white transition hover:bg-slate-50/80">
      <td className="px-5 py-4">
        <div className="space-y-1">
          <p className="font-semibold text-slate-900">{session.formation?.title || '—'}</p>
          <p className="text-sm text-slate-500">{session.formation?.description || '—'}</p>
        </div>
      </td>
      <td className="px-5 py-4 text-sm text-slate-700">{formatDate(session.start_date)}</td>
      <td className="px-5 py-4 text-sm text-slate-700">{formatDate(session.end_date)}</td>
      <td className="px-5 py-4 text-sm text-slate-700">{session.max_places ?? '—'}</td>
      <td className="px-5 py-4 text-sm text-slate-700">{session.available_places ?? '—'}</td>
      <td className="px-5 py-4 text-sm text-slate-700">{session.session_name || '—'}</td>
      <td className="px-5 py-4">
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(displayStatus)}`}>
          {displayStatus}
        </span>
      </td>
      <td className="px-5 py-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onView(session)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            aria-label="Voir la session"
          >
            <Eye size={16} />
          </button>
          <button
            type="button"
            onClick={() => onEdit(session)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
            aria-label="Modifier la session"
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(session)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            aria-label="Supprimer la session"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
}
