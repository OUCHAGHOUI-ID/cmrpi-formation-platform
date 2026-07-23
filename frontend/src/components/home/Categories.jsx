import React from 'react';
import { ArrowRight, Bot, BriefcaseBusiness, Laptop, ChartNoAxesCombined, Megaphone } from 'lucide-react';
import './Categories.css';

const categoriesData = [
  { icon: Bot, name: 'Intelligence Artificielle', courses: '12 formations' },
  { icon: BriefcaseBusiness, name: 'Gestion de Projet', courses: '8 formations' },
  { icon: Laptop, name: 'Développement Web', courses: '15 formations' },
  { icon: ChartNoAxesCombined, name: 'Data Science', courses: '10 formations' },
  { icon: Megaphone, name: 'Marketing Digital', courses: '7 formations' },
];

export default function Categories() {
  return (
    <section className="categories">
      <div className="categories-container">
        <div className="section-header">
          <h2>Nos Domaines de Formation</h2>
          <p>Explorez nos domaines spécialisés et choisissez celui qui correspond à vos ambitions</p>
        </div>

        <div className="categories-grid">
          {categoriesData.map((category, index) => {
            const Icon = category.icon;
            return (
              <div key={index} className="category-card">
                <div className="card-icon">
                  <Icon size={32} />
                </div>
                <h3>{category.name}</h3>
                <p>{category.courses}</p>
              </div>
            );
          })}
        </div>

        <div className="categories-footer">
          <button className="btn-view-all">
            Voir toutes les catégories
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
