import { Edit3, Trash2 } from 'lucide-react';

export default function CategoryCard({ category, onEdit, onDelete }) {
  return (
    <div className="group relative rounded-[1.5rem] border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Boutons d'action en haut à droite */}
      <div className="absolute right-4 top-4 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onEdit(category)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-blue-50 hover:border-blue-200 hover:text-blue-600"
          title="Modifier cette catégorie"
        >
          <Edit3 size={18} />
        </button>
        <button
          type="button"
          onClick={() => onDelete(category)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600"
          title="Supprimer cette catégorie"
        >
          <Trash2 size={18} />
        </button>
      </div>

      {/* Contenu de la carte */}
      <div className="flex flex-col items-center text-center">
        {/* Icône */}
        <div className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50 text-3xl">
          📚
        </div>

        {/* Titre */}
        <h3 className="text-lg font-semibold text-slate-950">{category.category_name}</h3>

        {/* Nombre de formations */}
        <p className="mt-3 text-sm text-slate-500">
          <span className="font-semibold text-slate-700">{category.formationCount || 0}</span>{' '}
          {(category.formationCount || 0) > 1 ? 'formations' : 'formation'}
        </p>

        {/* Description (optionnelle) */}
        {category.description && (
          <p className="mt-3 line-clamp-2 text-xs text-slate-500">{category.description}</p>
        )}
      </div>
    </div>
  );
}
