import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, TrendingUp } from 'lucide-react';
import { useParametres } from '../../context/useParametres';
import './Hero.css';

export default function Hero() {
  const { parametres } = useParametres();

  return (
    <section className="hero">
      <div className="hero-container">

        {/* =========================
            PARTIE GAUCHE
        ========================== */}
        <div className="hero-left">

          {/* Badge */}
          <div className="hero-badge">
            <span>✦ CENTRE D'EXCELLENCE</span>
          </div>

          {/* Titre */}
          <h1 className="hero-title">
            Développez Vos{' '}
            <span className="text-orange">Compétences</span>
            <br />
            avec {parametres.nom_organisation || ''}
          </h1>

          {/* Description */}
          <p className="hero-description">
            Formations professionnelles certifiantes dispensées par des
            experts reconnus. Accédez à un catalogue riche de programmes
            conçus pour booster votre carrière.
          </p>

          {/* =========================
              BOUTONS
          ========================== */}
          <div className="hero-buttons">

            {/* Formations */}
            <Link
              to="/formations"
              className="btn-primary"
            >
              <span>Découvrir les formations</span>
              <ArrowRight size={20} />
            </Link>

            {/* À propos */}
            <Link
              to="/about"
              className="btn-secondary"
            >
              <span>En savoir plus</span>
              <ArrowRight size={20} />
            </Link>

          </div>

          {/* =========================
              STATISTIQUES
          ========================== */}
          <div className="hero-stats">

            <div className="stat">
              <div className="stat-number">
                500+
              </div>
              <div className="stat-label">
                Apprenants formés
              </div>
            </div>

            <div className="stat">
              <div className="stat-number">
                66
              </div>
              <div className="stat-label">
                Formations actives
              </div>
            </div>

            <div className="stat">
              <div className="stat-number">
                15+
              </div>
              <div className="stat-label">
                Formateurs
              </div>
            </div>

            <div className="stat">
              <div className="stat-number">
                95%
              </div>
              <div className="stat-label">
                Satisfaction
              </div>
            </div>

          </div>
        </div>

        {/* =========================
            PARTIE DROITE
        ========================== */}
        <div className="hero-right">

          <div className="hero-image-container">

            {/* Cercles décoratifs */}
            <div className="circle-decoration circle-1"></div>
            <div className="circle-decoration circle-2"></div>

            {/* Image principale */}
            <img
              src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80"
              alt="Formation professionnelle"
              className="hero-image"
            />

            {/* =========================
                CARTE CERTIFICATION
            ========================== */}
            <div className="hero-card card-certified">

              <div className="card-content">

                <Award
                  size={28}
                  className="card-award"
                />

                <div className="card-badge">
                  Certifié
                </div>

                <p>
                  Officiel
                </p>

              </div>

            </div>

            {/* =========================
                CARTE STATISTIQUE
            ========================== */}
            <div className="hero-card card-stats">

              <div className="card-content">

                <TrendingUp
                  size={24}
                  className="card-trending"
                />

                <div className="card-number">
                  +42%
                </div>

                <div className="card-label">
                  Inscriptions
                </div>

              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}