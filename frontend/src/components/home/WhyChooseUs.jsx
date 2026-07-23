import React from 'react';
import { GraduationCap, BadgeCheck, User, Zap, Network, Award } from 'lucide-react';
import './WhyChooseUs.css';

const advantagesData = [
  { icon: GraduationCap, title: 'Formateurs Experts', description: 'Experts du domaine avec années d\'expérience' },
  { icon: BadgeCheck, title: 'Formations Certifiantes', description: 'Certifications reconnues et valorisables' },
  { icon: User, title: 'Suivi Personnalisé', description: 'Accompagnement adapté à votre progression' },
  { icon: Zap, title: 'Contenu Actualisé', description: 'Toujours à la pointe des dernières tendances' },
  { icon: Network, title: 'Réseau Professionnel', description: 'Connectez-vous avec d\'autres apprenants' },
];

export default function WhyChooseUs() {
  return (
    <section className="why-choose-us">
      <div className="why-container">
        <div className="why-left">
          <h2>Pourquoi choisir le CMRPI</h2>
          <p>
            Nous nous engageons à vous offrir une expérience d'apprentissage de qualité supérieure, avec des formations pensées pour votre réussite professionnelle et personnelle.
          </p>

          <div className="advantages-list">
            {advantagesData.map((advantage, index) => {
              const Icon = advantage.icon;
              return (
                <div key={index} className="advantage-item">
                  <div className="advantage-icon">
                    <Icon size={24} />
                  </div>
                  <div>
                    <h4>{advantage.title}</h4>
                    <p>{advantage.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="why-right">
          <div className="why-image-container">
            <img
              src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=500&q=80"
              alt="Pourquoi choisir CMRPI"
              className="why-image"
            />

            <div className="why-card">
              <div className="card-icon">
                <Award size={32} />
              </div>
              <div className="card-text">
                <div className="card-number">10+</div>
                <div className="card-label">Années d'expérience</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
