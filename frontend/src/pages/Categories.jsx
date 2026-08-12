import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Cpu,
  BookOpen,
  Briefcase,
  ShieldCheck,
  Globe,
  BarChart3,
  Laptop,
  Search,
  AlertCircle,
} from 'lucide-react';
import TopBar from '../components/home/TopBar';
import Navbar from '../components/navbar';
import Footer from '../components/home/Footer';
import formationService from '../services/formation.service';
import './Categories.css';

const normalizeCategory = (category) => ({
  id: String(category.category_id || category.id || ''),
  name: category.category_name || category.name || category.category || 'Catégorie',
  description: category.description || category.desc || category.summary || '',
  image: category.image || category.icon || '',
});

const getCategoryIcon = (name) => {
  const slug = (name || '').toLowerCase();
  if (slug.includes('intelligence') || slug.includes('ia')) return Cpu;
  if (slug.includes('data')) return BarChart3;
  if (slug.includes('web') || slug.includes('développement') || slug.includes('dev')) return Laptop;
  if (slug.includes('gestion') || slug.includes('projet') || slug.includes('management')) return Briefcase;
  if (slug.includes('cyber') || slug.includes('sécurité') || slug.includes('security')) return ShieldCheck;
  if (slug.includes('marketing') || slug.includes('digital')) return Globe;
  return BookOpen;
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [formations, setFormations] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError('');

      try {
        const [categoriesData, formationsData] = await Promise.all([
          formationService.getCategories(),
          formationService.getFormations(),
        ]);

        const normalizedCategories = Array.isArray(categoriesData)
          ? categoriesData.map(normalizeCategory)
          : [];

        const normalizedFormations = Array.isArray(formationsData) ? formationsData : [];

        setCategories(normalizedCategories);
        setFormations(normalizedFormations);
      } catch (err) {
        setError('Impossible de charger les catégories. Veuillez réessayer.');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [retryKey]);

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

  const filteredCategories = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (!query) return categoriesWithCounts;
    return categoriesWithCounts.filter((category) => category.name.toLowerCase().includes(query));
  }, [categoriesWithCounts, searchTerm]);

  const totalCategories = categories.length;
  const visibleCategories = filteredCategories.length;

  const handleRetry = () => {
    setRetryKey((prev) => prev + 1);
  };

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  return (
    <div className="categories-page">
      <TopBar />
      <Navbar />

      <main className="categories-main">
        <section className="categories-hero">
          <div className="categories-hero-inner">
            <div className="categories-breadcrumb">
              <span>Accueil</span>
              <span className="breadcrumb-separator">›</span>
              <span>Catégories</span>
            </div>

            <h1>Catégories de Formations</h1>
            <p>{totalCategories} domaine{totalCategories > 1 ? 's' : ''} d'expertise disponibles</p>
          </div>
        </section>

        <section className="categories-overview">
          <div className="categories-overview-header">
            <div>
              <p className="overline">Explorez nos domaines de formation</p>
              <h2>Découvrez nos catégories et les formations disponibles dans chaque domaine.</h2>
            </div>
            <div className="categories-status">
              <span>{totalCategories} catégorie{totalCategories > 1 ? 's' : ''} disponibles</span>
            </div>
          </div>

          <div className="categories-search">
            <div className="search-box">
              <Search size={18} />
              <input
                type="search"
                placeholder="Rechercher une catégorie..."
                value={searchTerm}
                onChange={handleSearchChange}
                aria-label="Rechercher une catégorie"
              />
            </div>
            <div className="category-summary">
              <span>{visibleCategories} catégorie{visibleCategories > 1 ? 's' : ''} affichée{visibleCategories > 1 ? 's' : ''}</span>
            </div>
          </div>

          {isLoading ? (
            <div className="categories-grid">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="category-card category-card-skeleton">
                  <div className="card-icon-skeleton" />
                  <div className="card-line-skeleton short" />
                  <div className="card-line-skeleton" />
                  <div className="card-line-skeleton button" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="categories-state categories-error">
              <AlertCircle size={24} />
              <div>
                <h3>Impossible de charger les catégories.</h3>
                <p>Vérifiez votre connexion ou réessayez dans un instant.</p>
                <button type="button" className="btn-retry" onClick={handleRetry}>
                  Réessayer
                </button>
              </div>
            </div>
          ) : totalCategories === 0 ? (
            <div className="categories-state categories-empty">
              <h3>Aucune catégorie disponible</h3>
              <p>Les catégories seront affichées ici dès qu'elles seront ajoutées.</p>
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="categories-state categories-empty">
              <h3>Aucune catégorie trouvée</h3>
              <p>Essayez un autre mot-clé pour trouver la bonne catégorie.</p>
            </div>
          ) : (
            <div className="categories-grid">
              {filteredCategories.map((category) => {
                const Icon = getCategoryIcon(category.name);
                return (
                  <article key={category.id} className="category-card">
                    <div className="category-card-top">
                      <div className="category-icon-wrapper">
                        {category.image ? (
                          <img src={category.image} alt={category.name} className="category-icon-image" />
                        ) : (
                          <div className="category-icon-default">
                            <Icon size={28} />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="category-card-body">
                      <h3>{category.name}</h3>
                      {category.description ? <p>{category.description}</p> : null}
                      <p className="category-count">
                        {category.count} formation{category.count > 1 ? 's' : ''}
                      </p>
                    </div>

                    <div className="category-card-footer">
                      <Link to={`/formations?category=${encodeURIComponent(category.id)}`} className="category-link">
                        <span>Voir les formations</span>
                        <ArrowRight size={18} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
