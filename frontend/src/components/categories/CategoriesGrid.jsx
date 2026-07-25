import CategoryCard from './CategoryCard';

export default function CategoriesGrid({ categories, onEdit, onDelete }) {
  if (categories.length === 0) {
    return (
      <div className="rounded-[2rem] border border-slate-200/80 bg-white p-12 text-center shadow-sm">
        <p className="text-sm text-slate-500">Aucune catégorie trouvée</p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => (
        <CategoryCard
          key={category.category_id || category.id}
          category={category}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
