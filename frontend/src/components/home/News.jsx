import React from 'react';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import './HomeExtras.css';

const news = [
  {
    date: '12 juin 2026',
    title: 'Le CMRPI ouvre une nouvelle session de formation digitale',
    summary: 'Découvrez les nouveaux parcours conçus pour les métiers du numérique.',
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=600&q=80',
  },
  {
    date: '28 mai 2026',
    title: 'Innovation et compétences : les clés de la transformation',
    summary: 'Un éclairage sur les compétences qui transforment déjà les organisations.',
    image: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=600&q=80',
  },
  {
    date: '09 mai 2026',
    title: 'Rencontre avec nos formateurs experts',
    summary: 'Portraits et conseils de professionnels qui accompagnent nos apprenants.',
    image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=600&q=80',
  },
];

export default function News() {
  return (
    <section className="home-news" aria-labelledby="news-title">
      <div className="home-section-heading news-heading">
        <div>
          <span className="home-kicker">Actualités</span>
          <h2 id="news-title">Les dernières nouvelles du CMRPI</h2>
        </div>
        <a href="#actualites" className="home-text-link">Toutes les actualités <ArrowUpRight size={18} /></a>
      </div>
      <div className="news-grid">
        {news.map((article) => (
          <article className="news-card" key={article.title}>
            <img src={article.image} alt="" />
            <div className="news-card-content">
              <span className="news-date"><CalendarDays size={15} /> {article.date}</span>
              <h3>{article.title}</h3>
              <p>{article.summary}</p>
              <a href="#lire-plus" className="home-text-link">Lire plus <ArrowUpRight size={17} /></a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
