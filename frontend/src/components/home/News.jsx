import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays } from 'lucide-react';
import './HomeExtras.css';
import { getActualites } from '../../services/actualite.service';

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

export default function News() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getActualites();
        if (!mounted) return;
        // filter published, sort by published_at desc, take 3
        const published = (data || []).filter((a) => a.status === 'Publié');
        published.sort((a, b) => {
          const da = a.published_at ? new Date(a.published_at).getTime() : 0;
          const db = b.published_at ? new Date(b.published_at).getTime() : 0;
          return db - da;
        });
        setItems(published.slice(0, 3));
      } catch (err) {
        if (!mounted) return;
        setError('Impossible de charger les actualités.');
        console.error('Error loading actualites', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();

    return () => { mounted = false; };
  }, []);

  return (
    <section className="home-news" aria-labelledby="news-title">
      <div className="home-section-heading news-heading">
        <div>
          <span className="home-kicker">Actualités</span>
          <h2 id="news-title">Les dernières nouvelles du CMRPI</h2>
        </div>
        <Link to="/actualites" className="home-text-link">Toutes les actualités <ArrowUpRight size={18} /></Link>
      </div>

      {error ? <div className="mb-4 text-sm text-rose-600">{error}</div> : null}

      <div className="news-grid">
        {loading ? (
          // keep layout: render 3 placeholders
          [0,1,2].map((i) => (
            <article className="news-card" key={i}>
              <div className="bg-slate-200 h-40 w-full" />
              <div className="news-card-content">
                <span className="news-date"><CalendarDays size={15} />&nbsp;—</span>
                <h3 className="bg-slate-200 h-6 w-3/4 rounded-sm" />
                <p className="bg-slate-200 h-4 w-full rounded-sm mt-2" />
                <div className="mt-4"><span className="home-text-link">&nbsp;</span></div>
              </div>
            </article>
          ))
        ) : items.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-600">Aucune actualité publiée pour le moment.</div>
        ) : (
          items.map((article) => (
            <article className="news-card" key={article.actualite_id}>
              <img src={article.image || ''} alt={article.title || ''} />
              <div className="news-card-content">
                <span className="news-date"><CalendarDays size={15} /> {formatDate(article.published_at)}</span>
                <h3>{article.title}</h3>
                <p>{article.description}</p>
                <Link to={`/actualites/${article.actualite_id}`} className="home-text-link">Lire plus <ArrowUpRight size={17} /></Link>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
