import React from 'react';
import { Star, Clock, Award, Users, ArrowRight } from 'lucide-react';
import './PopularCourses.css';

const coursesData = [
  {
    id: 1,
    title: 'Intelligence Artificielle & Machine Learning',
    category: 'Intelligence Artificielle',
    image: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=700&q=85',
    rating: 4.8,
    reviews: 124,
    duration: '40h',
    level: 'Avancé',
    places: '15/20',
    price: '2 500 MAD',
  },
  {
    id: 2,
    title: 'Gestion de Projet Agile & Scrum',
    category: 'Gestion de Projet',
    image: 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=700&q=85',
    rating: 4.6,
    reviews: 89,
    duration: '24h',
    level: 'Intermédiaire',
    places: '22/25',
    price: '1 800 MAD',
  },
  {
    id: 3,
    title: 'Data Science avec Python',
    category: 'Data Science',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=700&q=85',
    rating: 4.7,
    reviews: 67,
    duration: '35h',
    level: 'Intermédiaire',
    places: '12/18',
    price: '2 200 MAD',
  },
];

export default function PopularCourses() {
  return (
    <section className="popular-courses">
      <div className="courses-container">
        <div className="section-header">
          <h2>Formations Populaires</h2>
          <p>Découvrez les formations les plus demandées par nos apprenants</p>
        </div>

        <div className="courses-grid">
          {coursesData.map((course) => (
            <div key={course.id} className="course-card">
              <div className="course-image-wrapper">
                <img src={course.image} alt={course.title} className="course-image" />
                <span className="course-badge-category">{course.category}</span>
                <span className="course-badge-status">Actif</span>
              </div>

              <div className="course-content">
                <h3>{course.title}</h3>

                <div className="course-rating">
                  <div className="stars">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={16}
                        className={i < Math.floor(course.rating) ? 'filled' : ''}
                      />
                    ))}
                  </div>
                  <span className="review-count">({course.reviews} avis)</span>
                </div>

                <div className="course-meta">
                  <div className="meta-item">
                    <Clock size={18} />
                    <span>{course.duration}</span>
                  </div>
                  <div className="meta-item">
                    <Award size={18} />
                    <span>{course.level}</span>
                  </div>
                  <div className="meta-item">
                    <Users size={18} />
                    <span>{course.places}</span>
                  </div>
                </div>

                <div className="course-footer">
                  <span className="course-price">{course.price}</span>
                  <button className="btn-details">
                    Voir détails
                    <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="courses-footer">
          <button className="btn-view-all">
            Voir tout
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
