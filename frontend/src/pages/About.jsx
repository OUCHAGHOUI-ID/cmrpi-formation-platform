import React from 'react';
import TopBar from '../components/home/TopBar';
import Navbar from '../components/navbar';
import Footer from '../components/home/Footer';
import heroImg from '../assets/hero.png';
import './About.css';

export default function About() {
  return (
    <div className="about-page">
      <TopBar />
      <Navbar />

      <section className="about-hero">
        <div className="about-hero-inner">
          <h1>À propos du CMRPI</h1>
          <div className="accent-line" />
          <p>
            Le Centre Marocain de Recherche Polydisciplinaire et d'Innovation (CMRPI) est une institution de référence dédiée à la formation professionnelle, la recherche appliquée et l'innovation au Maroc.
          </p>
        </div>
      </section>

      <section className="mission-section">
        <div className="mission-inner">
          <div className="mission-text">
            <h2>Notre Mission</h2>
            <div className="accent-line small" />
            <p>
              Fondé en 2015, le CMRPI a pour mission principale de contribuer au développement des compétences humaines et à l'avancement de la recherche scientifique au Maroc.
            </p>

            <p>
              Nous proposons des programmes de formation certifiants, des workshops thématiques et des conférences scientifiques qui répondent aux besoins du marché de l'emploi marocain et international.
            </p>
          </div>

          <div className="mission-image">
            <img src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=700&h=480&fit=crop&auto=format" />
          </div>
        </div>
      </section>

      <section className="values-section">
        <h2 className="section-title">Nos Valeurs</h2>
        <div className="accent-line center" />
        <div className="values-grid">
          <div className="value-card">
            <div className="value-icon">🎯</div>
            <h3>Excellence</h3>
            <p>Des programmes de qualité supérieure conçus par des experts reconnus dans leurs domaines.</p>
          </div>

          <div className="value-card">
            <div className="value-icon">🤝</div>
            <h3>Intégrité</h3>
            <p>Transparence et honnêteté dans toutes nos relations avec nos apprenants et partenaires.</p>
          </div>

          <div className="value-card">
            <div className="value-icon">💡</div>
            <h3>Innovation</h3>
            <p>Nous intégrons constamment les dernières avancées pédagogiques et technologiques.</p>
          </div>

          <div className="value-card">
            <div className="value-icon">🌱</div>
            <h3>Développement</h3>
            <p>Accompagner chaque apprenant dans sa croissance personnelle et professionnelle.</p>
          </div>
        </div>
      </section>

      <section className="stats-section">
        <div className="stats-container">
          <div className="stat">
            <div className="stat-number">500+</div>
            <div className="stat-label">Apprenants formés</div>
          </div>
          <div className="stat">
            <div className="stat-number">66</div>
            <div className="stat-label">Formations actives</div>
          </div>
          <div className="stat">
            <div className="stat-number">15+</div>
            <div className="stat-label">Formateurs experts</div>
          </div>
          <div className="stat">
            <div className="stat-number">10+</div>
            <div className="stat-label">Années d'expérience</div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
