import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Award, Users, Loader2 } from 'lucide-react';
import formationService from '../../services/formation.service';
import './PopularCourses.css';

export default function PopularCourses() {
  const [formations, setFormations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    async function loadFormations() {
      setIsLoading(true);
      setError('');

      try {
        const data = await formationService.getFormations();
        if (!mounted) return;
        setFormations(Array.isArray(data) ? data : []);
      } catch (err) {
        if (!mounted) return;
        setFormations([]);
        setError(err?.message || 'Impossible de charger les formations.');
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    loadFormations();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section className="popular-courses" id="formations">
      <div className="courses-container">
        <div className="section-header">
          <h2>Formations Populaires</h2>
          <p>Découvrez les formations les plus demandées par nos apprenants</p>
        </div>

        {isLoading ? (
          <div className="courses-status-message">
            <Loader2 className="status-loader" />
            <p>Chargement des formations...</p>
          </div>
        ) : error ? (
          <div className="courses-status-message error">
            <p>Impossible de charger les formations.</p>
            <p className="error-detail">{error}</p>
          </div>
        ) : formations.length === 0 ? (
          <div className="courses-status-message empty">
            <p>Aucune formation disponible.</p>
          </div>
        ) : (
          <>
            <div className="courses-grid">
              {formations.map((course) => (
                <div key={course.id || course.formation_id || course.title} className="course-card">
                  <div className="course-image-wrapper">
                    {course.image ? (
                      <img src={course.image} alt={course.title || 'Formation'} className="course-image" />
                    ) : (
                      <div className="course-image-placeholder">Image indisponible</div>
                    )}
                    {course.category_name ? (
                      <span className="course-badge-category">{course.category_name}</span>
                    ) : null}
                    {course.status ? (
                      <span className="course-badge-status">{course.status}</span>
                    ) : null}
                  </div>

                  <div className="course-content">
                    <h3>{course.title || 'Formation'}</h3>
                    {course.description ? <p className="course-description">{course.description}</p> : null}

                    <div className="course-meta">
                      {course.duration ? (
                        <div className="meta-item">
                          <Clock size={18} />
                          <span>{course.duration}</span>
                        </div>
                      ) : null}
                      {course.level ? (
                        <div className="meta-item">
                          <Award size={18} />
                          <span>{course.level}</span>
                        </div>
                      ) : null}
                      {course.price !== undefined && course.price !== null ? (
                        <div className="meta-item">
                          <Users size={18} />
                          <span>{typeof course.price === 'number' ? `${course.price} MAD` : course.price}</span>
                        </div>
                      ) : null}
                    </div>

                    <div className="course-footer">
                      <Link to={`/formations/${course.id || course.formation_id}`} className="btn-details inline-flex items-center gap-2">
                        Voir détails
                        <ArrowRight size={18} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
