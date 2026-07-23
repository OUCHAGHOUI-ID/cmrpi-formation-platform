import React from 'react';
import { ArrowRight, Award, TrendingUp } from 'lucide-react';
import './Hero.css';

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-container">
        <div className="hero-left">
          <div className="hero-badge">
            <span>✦ CENTRE D'EXCELLENCE</span>
          </div>
          
          <h1 className="hero-title">
            Développez Vos <span className="text-orange">Compétences</span><br /> avec le CMRPI
          </h1>
          
          <p className="hero-description">
            Formations professionnelles certifiantes dispensées par des experts reconnus. Accédez à un catalogue riche de programmes conçus pour booster votre carrière.
          </p>

          <div className="hero-buttons">
            <button className="btn-primary">
              Découvrir les formations
              <ArrowRight size={20} />
            </button>
            <button className="btn-secondary">
              En savoir plus
              <ArrowRight size={20} />
            </button>
          </div>

          <div className="hero-stats">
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
              <div className="stat-label">Formateurs</div>
            </div>
            <div className="stat">
              <div className="stat-number">95%</div>
              <div className="stat-label">Satisfaction</div>
            </div>
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-image-container">
            <div className="circle-decoration circle-1"></div>
            <div className="circle-decoration circle-2"></div>
            
            <img 
              src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=600&q=80"
              alt="Formation"
              className="hero-image"
            />

            <div className="hero-card card-certified">
              <div className="card-content">
                <Award size={28} className="card-award" />
                <div className="card-badge">Certifié</div>
                <p>Officiel</p>
              </div>
            </div>

            <div className="hero-card card-stats">
              <div className="card-content">
                <TrendingUp size={24} className="card-trending" />
                <div className="card-number">+42%</div>
                <div className="card-label">Inscriptions</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
