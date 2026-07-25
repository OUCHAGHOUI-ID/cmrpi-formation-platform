import { Loader2 } from 'lucide-react';
import FormationRow from './FormationRow';

export default function FormationTable({ formations, isLoading, onView, onEdit, onDelete }) {
  if (isLoading) {
    return (
      <div className="rounded-[2rem] border border-slate-200/80 bg-white p-16 shadow-sm">
        <div className="flex flex-col items-center justify-center gap-4 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-blue-700" />
          <p>Chargement des formations...</p>
        </div>
      </div>
    );
  }

  if (!formations.length) {
    return (
      <div className="rounded-[2rem] border border-dashed border-slate-200 bg-white p-16 text-center shadow-sm">
        <p className="text-lg font-semibold text-slate-900">Aucune formation trouvée</p>
        <p className="mt-2 text-sm text-slate-500">Aucune donnée n’est disponible pour le moment.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left">
          <thead className="bg-slate-50/80 text-sm text-slate-600">
            <tr>
              <th className="px-5 py-4 font-semibold">Image</th>
              <th className="px-5 py-4 font-semibold">Formation</th>
              <th className="px-5 py-4 font-semibold">Catégorie</th>
              <th className="px-5 py-4 font-semibold">Prix</th>
              <th className="px-5 py-4 font-semibold">Niveau</th>
              <th className="px-5 py-4 font-semibold">Durée</th>
              <th className="px-5 py-4 font-semibold">Statut</th>
              <th className="px-5 py-4 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {formations.map((formation) => (
              <FormationRow
                key={formation.id}
                formation={formation}
                onView={onView}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
