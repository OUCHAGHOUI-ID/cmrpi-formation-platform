import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CalendarDays, Loader2 } from 'lucide-react';
import TopBar from '../components/home/TopBar';
import Navbar from '../components/navbar';
import Footer from '../components/home/Footer';
import actualiteService from '../services/actualite.service';

function formatDate(value) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
}

export default function ActualiteDetail() {
  const { id } = useParams();
  const [actualite, setActualite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await actualiteService.getActualiteById(id);
        if (!active) return;
        if (!data || !(data.actualite_id || data.id)) {
          setActualite(null);
          setError('Actualité introuvable.');
          return;
        }
        setActualite(data);
      } catch (err) {
        if (!active) return;
        setActualite(null);
        setError(err?.message || 'Impossible de charger l\'actualité.');
      } finally {
        if (active) setLoading(false);
      }
    };

    load();

    return () => { active = false; };
  }, [id]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar />
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {loading ? (
          <div className="rounded-[2rem] border border-slate-200 bg-white p-12 text-center shadow-sm shadow-slate-200/50">
            <Loader2 className="mx-auto mb-4 h-10 w-10 animate-spin text-blue-600" />
            <p className="text-lg font-medium text-slate-900">Chargement de l'actualité...</p>
          </div>
        ) : error ? (
          <div className="rounded-[2rem] border border-rose-200 bg-rose-50 p-12 text-center shadow-sm shadow-rose-100">
            <p className="text-lg font-semibold text-rose-700">{error}</p>
          </div>
        ) : actualite ? (
          <div className="space-y-8">
            <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm shadow-slate-200/40">
              <div className="space-y-3">
                <h1 className="text-3xl font-semibold text-slate-950">{actualite.title}</h1>
                <div className="text-sm text-slate-500 flex items-center gap-3">
                  <CalendarDays /> <span>{formatDate(actualite.published_at)}</span>
                </div>
              </div>
            </div>

            <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm shadow-slate-200/40">
              {actualite.image ? (
                <img src={actualite.image} alt={actualite.title || 'Image actualité'} className="mx-auto mb-6 h-80 w-full max-w-4xl rounded-[1.25rem] object-cover" />
              ) : (
                <div className="flex h-80 items-center justify-center rounded-[1.25rem] border border-dashed border-slate-200 bg-slate-50 text-base text-slate-500">Image indisponible</div>
              )}

              <div className="prose max-w-none mt-4 text-slate-700">
                <p className="text-lg font-medium text-slate-900">{actualite.description}</p>
                <div className="mt-4 whitespace-pre-line">{actualite.content}</div>
              </div>
            </div>
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
