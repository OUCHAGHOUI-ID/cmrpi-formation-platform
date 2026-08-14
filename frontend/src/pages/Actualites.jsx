import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Loader2 } from 'lucide-react';
import TopBar from '../components/home/TopBar';
import Navbar from '../components/navbar';
import Footer from '../components/home/Footer';
import actualiteService from '../services/actualite.service';
import '../components/home/HomeExtras.css';

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

export default function Actualites() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await actualiteService.getActualites();
        if (!mounted) return;
        const arr = Array.isArray(data) ? data : [];
        // sort by published_at desc if present
        arr.sort((a, b) => {
          const da = a.published_at ? new Date(a.published_at).getTime() : 0;
          const db = b.published_at ? new Date(b.published_at).getTime() : 0;
          return db - da;
        });
        setItems(arr);
      } catch (err) {
        if (!mounted) return;
        console.error('Error loading actualites', err);
        setError('Impossible de charger les actualités.');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar />
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <section className="home-news" aria-labelledby="all-news-title">
          <div className="home-section-heading news-heading">
            <div>
              <span className="home-kicker">Actualités</span>
              <h2 id="all-news-title">Toutes les actualités du CMRPI</h2>
            </div>
            <Link to="/actualites" className="home-text-link">Actualités</Link>
          </div>

          {error ? <div className="mb-4 text-sm text-rose-600">{error}</div> : null}

          <div className="news-grid">
            {loading ? (
              // show placeholders equal to 6 for layout
              [0,1,2,3,4,5].map((i) => (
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
              <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-600">Aucune actualité disponible pour le moment.</div>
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
      </main>

      <Footer />
    </div>
  );
}
