import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Grid, List, Loader2, Search, Star, AlertTriangle } from 'lucide-react';
import TopBar from '../components/home/TopBar';
import Navbar from '../components/navbar';
import Footer from '../components/home/Footer';
import formationService from '../services/formation.service';
import './Formations.css';

const STORAGE_KEY = 'cmrpi-formations-view-mode';

const normalizeCategory = (category) => ({
  id: String(category.category_id || category.id || category.category?.id || ''),
  name: category.category_name || category.name || category.category?.name || category.category || 'Catégorie',
  description: category.description || category.desc || '',
});

const ratingStars = (rating) => {
  const value = Number(rating);
  if (!Number.isFinite(value) || value <= 0) return null;
  return Array.from({ length: 5 }, (_, index) => index < Math.round(value));
};

const truncate = (value, length = 140) => {
  if (!value) return '';
  return value.length <= length ? value : `${value.slice(0, length).trim()}…`;
};

export default function FormationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [formations, setFormations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoadingFormations, setIsLoadingFormations] = useState(true);
  const [isLoadingCategories, setIsLoadingCategories] = useState(true);
  const [formationsError, setFormationsError] = useState('');
  const [categoriesError, setCategoriesError] = useState('');
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCategoryId, setSelectedCategoryId] = useState(searchParams.get('category') || 'all');
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) || 'grid';
  });

  useEffect(() => {
    const loadData = async () => {
      setIsLoadingFormations(true);
      setFormationsError('');
      setIsLoadingCategories(true);
      setCategoriesError('');

      const categoriesPromise = formationService.getCategories();
      const formationsPromise = formationService.getFormations();

      try {
        const [categoriesData, formationsData] = await Promise.all([categoriesPromise, formationsPromise]);
        setCategories(Array.isArray(categoriesData) ? categoriesData.map(normalizeCategory) : []);
        setFormations(Array.isArray(formationsData) ? formationsData : []);
      } catch (err) {
        if (!Array.isArray(categories) && err.message?.toLowerCase().includes('cat')) {
          setCategories([]);
          setCategoriesError('Impossible de charger les catégories.');
        }
        if (!Array.isArray(formations) && err.message?.toLowerCase().includes('formation')) {
          setFormations([]);
          setFormationsError('Impossible de charger les formations.');
        }
        const message = err.message || 'Impossible de charger les données.';
        if (message.toLowerCase().includes('categorie')) {
          setCategoriesError('Impossible de charger les catégories.');
        }
        if (message.toLowerCase().includes('formation')) {
          setFormationsError('Impossible de charger les formations.');
        }
      } finally {
        setIsLoadingFormations(false);
        setIsLoadingCategories(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, viewMode);
  }, [viewMode]);

  const categoriesWithCounts = useMemo(() => {
    const counts = formations.reduce((acc, formation) => {
      const categoryId = String(formation.category_id || formation.category?.id || '');
      if (!categoryId) return acc;
      acc[categoryId] = (acc[categoryId] || 0) + 1;
      return acc;
    }, {});

    return categories.map((category) => ({
      ...category,
      count: counts[category.id] ?? null,
    }));
  }, [categories, formations]);

  const filteredFormations = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return formations.filter((formation) => {
      const isCategoryMatch =
        selectedCategoryId === 'all' ||
        String(formation.category_id || formation.category?.id || '').toLowerCase() === selectedCategoryId.toLowerCase();

      if (!isCategoryMatch) return false;

      if (!query) return true;

      const title = String(formation.title || formation.name || '').toLowerCase();
      const description = String(formation.description || formation.summary || '').toLowerCase();
      const categoryName = String(formation.category_name || formation.category || '').toLowerCase();

      return title.includes(query) || description.includes(query) || categoryName.includes(query);
    });
  }, [formations, selectedCategoryId, searchTerm]);

  const totalFormations = formations.length;
  const filteredCount = filteredFormations.length;

  const handleCategorySelect = (categoryId) => {
    setSelectedCategoryId(categoryId);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (categoryId === 'all') {
        next.delete('category');
      } else {
        next.set('category', categoryId);
      }
      return next;
    });
  };

  const handleSearchChange = (event) => {
    const { value } = event.target;
    setSearchTerm(value);
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) {
        next.set('search', value);
      } else {
        next.delete('search');
      }
      return next;
    });
  };

  const renderRating = (formation) => {
    const score = Number(formation.rating ?? formation.note ?? formation.stars);
    const reviewCount = formation.review_count || formation.reviews || formation.comment_count || formation.comments;
    if (!Number.isFinite(score) || score <= 0) return null;

    return (
      <div className="formation-rating">
        <Star size={14} />
        <span>{score.toFixed(1)}</span>
        {reviewCount ? <span className="rating-count">({reviewCount})</span> : null}
      </div>
    );
  };

  return (
    <div className="formations-page">
      <TopBar />
      <Navbar />

      <main className="formations-main">
        <section className="formations-hero">
          <div className="formations-hero-inner">
            <div className="formations-breadcrumb">
              <span>Accueil</span>
              <span className="breadcrumb-separator">›</span>
              <span>Formations</span>
            </div>
            <h1>Nos Formations</h1>
            <p>
              {totalFormations} formation{totalFormations > 1 ? 's' : ''} disponibles pour développer vos compétences
            </p>
          </div>
        </section>

        <section className="formations-content">
          <aside className="formations-sidebar">
            <div className="filter-card">
              <div className="filter-card-header">
                <h2>Filtres</h2>
              </div>

              <div className="filter-section">
                <label htmlFor="formation-search">Recherche</label>
                <div className="search-field">
                  <Search size={18} />
                  <input
                    id="formation-search"
                    type="text"
                    value={searchTerm}
                    onChange={handleSearchChange}
                    placeholder="Rechercher..."
                    aria-label="Rechercher des formations"
                  />
                </div>
              </div>

              <div className="filter-section">
                <label>Catégorie</label>
                <button
                  type="button"
                  className={`category-pill ${selectedCategoryId === 'all' ? 'active' : ''}`}
                  onClick={() => handleCategorySelect('all')}
                >
                  🏷️ Toutes les catégories
                </button>
                <div className="category-list">
                  {isLoadingCategories ? (
                    Array.from({ length: 5 }).map((_, index) => (
                      <div key={index} className="category-skeleton" />
                    ))
                  ) : categoriesWithCounts.length > 0 ? (
                    categoriesWithCounts.map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        className={`category-pill ${selectedCategoryId === category.id ? 'active' : ''}`}
                        onClick={() => handleCategorySelect(category.id)}
                      >
                        <span>{category.name}</span>
                        {category.count !== null ? <span className="category-count">{category.count}</span> : null}
                      </button>
                    ))
                  ) : (
                    <p className="filter-empty">Aucune catégorie disponible.</p>
                  )}
                </div>
              </div>

              {categoriesError ? (
                <div className="filter-error">
                  <AlertTriangle size={18} />
                  <p>Impossible de charger les catégories.</p>
                </div>
              ) : null}
            </div>
          </aside>

          <div className="formations-listing">
            <div className="listing-toolbar">
              <div>
                <p className="listing-count">{filteredCount} formation{filteredCount > 1 ? 's' : ''} trouvée{filteredCount > 1 ? 's' : ''}</p>
              </div>
              <div className="view-mode-toggle">
                <button
                  type="button"
                  className={viewMode === 'grid' ? 'active' : ''}
                  onClick={() => setViewMode('grid')}
                  aria-label="Mode grille"
                >
                  <Grid size={18} />
                </button>
                <button
                  type="button"
                  className={viewMode === 'list' ? 'active' : ''}
                  onClick={() => setViewMode('list')}
                  aria-label="Mode liste"
                >
                  <List size={18} />
                </button>
              </div>
            </div>

            {isLoadingFormations ? (
              <div className="formations-skeletons">
                {Array.from({ length: viewMode === 'grid' ? 6 : 4 }).map((_, index) => (
                  <div key={index} className={`formation-skeleton ${viewMode}`} />
                ))}
              </div>
            ) : formationsError ? (
              <div className="formations-error">
                <AlertTriangle size={24} />
                <div>
                  <h2>Impossible de charger les formations.</h2>
                  <p>Une erreur est survenue. Veuillez réessayer.</p>
                  <button type="button" onClick={() => window.location.reload()} className="btn-retry">
                    Réessayer
                  </button>
                </div>
              </div>
            ) : filteredFormations.length === 0 ? (
              <div className="formations-empty">
                <h2>Aucune formation trouvée</h2>
                <p>Essayez un autre terme de recherche ou sélectionnez une autre catégorie.</p>
                <button type="button" className="btn-reset" onClick={() => { setSearchTerm(''); handleCategorySelect('all'); }}>
                  Réinitialiser les filtres
                </button>
              </div>
            ) : (
              <div className={`formation-grid ${viewMode}`}>
                {filteredFormations.map((formation) => {
                  const formationId = formation.id || formation.formation_id || formation._id || '';
                  const rating = Number(formation.rating ?? formation.note ?? formation.stars);
                  return (
                    <article key={formationId || formation.title} className={`formation-card ${viewMode}`}>
                      <Link to={`/formations/${formationId}`} className="formation-card-link" aria-label={`Voir détails de ${formation.title}`}>
                        <div className="formation-image-wrapper">
                          {formation.image ? (
                            <img src={formation.image} alt={formation.title || 'Formation'} />
                          ) : (
                            <div className="formation-image-placeholder">Image indisponible</div>
                          )}
                          {formation.level ? (
                            <span className="formation-badge">{formation.level}</span>
                          ) : null}
                        </div>

                        <div className="formation-card-body">
                          {formation.category_name ? (
                            <span className="formation-category">{formation.category_name}</span>
                          ) : null}

                          <h3>{formation.title || 'Titre de formation'}</h3>

                          {viewMode === 'grid' && formation.description ? (
                            <p className="formation-description">{truncate(formation.description, 120)}</p>
                          ) : null}

                          <div className="formation-meta">
                            {formation.duration ? <span>{formation.duration}</span> : null}
                            {formation.status ? <span className="formation-status">{formation.status}</span> : null}
                          </div>

                          {rating > 0 ? (
                            <div className="formation-rating-row">{renderRating(formation)}</div>
                          ) : null}

                          {formation.price !== undefined && formation.price !== null ? (
                            <div className="formation-price">{typeof formation.price === 'number' ? `${formation.price.toLocaleString('fr-FR')} MAD` : formation.price}</div>
                          ) : null}
                        </div>

                        <div className="formation-card-footer">
                          <span className="btn-details">Voir détails</span>
                          <ArrowRight size={16} />
                        </div>
                      </Link>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
