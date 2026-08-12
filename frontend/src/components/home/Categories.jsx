import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bot, BriefcaseBusiness, Laptop, ChartNoAxesCombined, Megaphone } from 'lucide-react';
import formationService from '../../services/formation.service';
import './Categories.css';

const getCategoryIcon = (name) => {
  const slug = (name || '').toLowerCase();
  if (slug.includes('intelligence') || slug.includes('ia')) return Bot;
  if (slug.includes('gestion') || slug.includes('projet') || slug.includes('management')) return BriefcaseBusiness;
  if (slug.includes('web') || slug.includes('développement') || slug.includes('dev')) return Laptop;
  if (slug.includes('data')) return ChartNoAxesCombined;
  if (slug.includes('marketing') || slug.includes('digital')) return Megaphone;
  return Bot;
};

const normalizeCategory = (category) => ({
  id: String(category.category_id || category.id || ''),
  name: category.category_name || category.name || category.category || 'Catégorie',
});

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [formations, setFormations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError('');

      try {
        const [categoriesData, formationsData] = await Promise.all([
          formationService.getCategories(),
          formationService.getFormations(),
        ]);

        setCategories(Array.isArray(categoriesData) ? categoriesData.map(normalizeCategory) : []);
        setFormations(Array.isArray(formationsData) ? formationsData : []);
      } catch (err) {
        setError('Impossible de charger les catégories pour le moment.');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const categoriesWithCounts = useMemo(() => {
    const counts = formations.reduce((acc, formation) => {
      const categoryId = String(formation.category_id || formation.category?.id || '');
      if (!categoryId) return acc;
      acc[categoryId] = (acc[categoryId] || 0) + 1;
      return acc;
    }, {});

    return categories.map((category) => ({
      ...category,
      count: counts[category.id] || 0,
    }));
  }, [categories, formations]);

  return (
    <section className="categories">
      <div className="categories-container">
        <div className="section-header">
          <h2>Nos Domaines de Formation</h2>
          <p>Explorez nos domaines spécialisés et choisissez celui qui correspond à vos ambitions</p>
        </div>

        {isLoading ? (
          <div className="categories-grid">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="category-card category-card-skeleton">
                <div className="card-icon-skeleton" />
                <div className="card-line-skeleton short" />
                <div className="card-line-skeleton" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="categories-error">
            <p>{error}</p>
          </div>
        ) : (
          <>
            <div className="categories-grid">
              {categoriesWithCounts.map((category) => {
                const Icon = getCategoryIcon(category.name);
                return (
                  <Link
                    key={category.id}
                    to={`/formations?category=${encodeURIComponent(category.id)}`}
                    className="category-card"
                  >
                    <div className="card-icon">
                      <Icon size={28} />
                    </div>
                    <h3>{category.name}</h3>
                    <p>{category.count} formation{category.count > 1 ? 's' : ''}</p>
                  </Link>
                );
              })}
            </div>

            <div className="categories-footer">
              <Link to="/categories" className="btn-view-all">
                Voir toutes les catégories
                <ArrowRight size={20} />
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
