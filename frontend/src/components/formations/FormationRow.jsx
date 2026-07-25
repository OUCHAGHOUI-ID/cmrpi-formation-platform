import { Eye, Pencil, Trash2 } from 'lucide-react';

const placeholderImage = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNDAiIGhlaWdodD0iMTAwIj48cmVjdCB3aWR0aD0iMTQwIiBoZWlnaHQ9IjEwMCIgZmlsbD0iI2YwZjBmMCIgcng9IjQ2IiByeT0iNDAiLz48dGV4dCB4PSI3MCIgeT0iNTUiIGZvbnQtc2l6ZT0iMTQiIGZpbGw9IiM3Nzc3NzcgIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj5JbWFnZTwvdGV4dD48L3N2Zz4=';

const getStatusBadgeClass = (status) => {
  if (String(status).toLowerCase() === 'disponible') {
    return 'bg-emerald-100 text-emerald-700';
  }
  return 'bg-rose-100 text-rose-700';
};

export default function FormationRow({ formation, onView, onEdit, onDelete }) {
  return (
    <tr className="border-t border-slate-200/80 bg-white transition hover:bg-slate-50/80">
      <td className="px-5 py-4">
        {formation.image ? (
          <img
            src={formation.image}
            alt={formation.title}
            className="h-14 w-20 rounded-2xl object-cover shadow-sm"
            onError={(event) => {
              event.currentTarget.src = placeholderImage;
            }}
          />
        ) : (
          <img
            src={placeholderImage}
            alt="Image non disponible"
            className="h-14 w-20 rounded-2xl object-cover shadow-sm"
          />
        )}
      </td>
      <td className="px-5 py-4">
        <div className="space-y-1">
          <p className="font-semibold text-slate-900">{formation.title}</p>
          <p className="text-sm text-slate-500">{formation.description}</p>
        </div>
      </td>
      <td className="px-5 py-4 text-sm text-slate-700">{formation.category_name || '—'}</td>
      <td className="px-5 py-4 text-sm text-slate-700">{formation.price ? `${formation.price.toLocaleString('fr-FR')} MAD` : 'Gratuit'}</td>
      <td className="px-5 py-4 text-sm text-slate-700">{formation.level || '—'}</td>
      <td className="px-5 py-4 text-sm text-slate-700">{formation.duration || '—'}</td>
      <td className="px-5 py-4">
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getStatusBadgeClass(formation.status)}`}>
          {formation.status || 'Disponible'}
        </span>
      </td>
      <td className="px-5 py-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onView(formation)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
            aria-label="Voir la formation"
          >
            <Eye size={16} />
          </button>
          <button
            type="button"
            onClick={() => onEdit(formation)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-700"
            aria-label="Modifier la formation"
          >
            <Pencil size={16} />
          </button>
          <button
            type="button"
            onClick={() => onDelete(formation)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
            aria-label="Supprimer la formation"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
}
