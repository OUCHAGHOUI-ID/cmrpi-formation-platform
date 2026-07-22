import React from 'react';
import { Award, BookOpen, Smile, Users } from 'lucide-react';
import './HomeExtras.css';

const stats = [
  { value: '150+', label: 'formations', icon: BookOpen },
  { value: '3000+', label: 'apprenants', icon: Users },
  { value: '80+', label: 'formateurs', icon: Award },
  { value: '95%', label: 'de satisfaction', icon: Smile },
];

export default function Stats() {
  return (
    <section className="home-stats-section" aria-labelledby="stats-title">
      <div className="home-section-heading compact-heading">
        <span className="home-kicker">Notre impact</span>
        <h2 id="stats-title">Une communauté qui avance ensemble</h2>
      </div>
      <div className="home-stats-grid">
        {stats.map(({ value, label, icon: Icon }) => (
          <article className="home-stat-card" key={label}>
            <Icon size={24} aria-hidden="true" />
            <strong>{value}</strong>
            <span>{label}</span>
          </article>
        ))}
      </div>
    </section>
  );
}
