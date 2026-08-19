import React, { useMemo, useState } from 'react';
import { useLocation, Link } from 'react-router-dom';
import formationService from '../services/formation.service';

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

// Normalize string: lowercase, NFD, remove diacritics and control chars
const normalize = (value) =>
  String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, '')
    .trim();

function getItemDate(item) {
  return item?.created_at || item?.createdAt || item?.start_date || null;
}

export default function SearchResults() {
  const q = useQuery().get('query') || '';
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [page, setPage] = useState(1);

  // Use cached formations only; do not trigger API calls
  const formations = formationService.getCachedFormations() || null;

  const perPage = 10;

  const availableTypes = useMemo(() => {
    const types = ['all'];
    if (formations && formations.length) types.push('formations');
    return types;
  }, [formations]);

  const query = (q || '').trim();

  const matchedFormations = useMemo(() => {
    if (!formations) return null; // resource not available
    if (!query) return formations;
    const qn = normalize(query);
    return formations.filter((f) => {
      const hay = [f.title, f.name, f.description, f.category_name, f.category].filter(Boolean).join(' ');
      return normalize(hay).includes(qn);
    });
  }, [formations, query]);

  // date filtering
  const applyDateFilter = (items) => {
    if (!items) return items;
    if (dateFilter === 'all') return items;
    const now = Date.now();
    let from = null;
    if (dateFilter === 'today') {
      const d = new Date(); d.setHours(0, 0, 0, 0); from = d.getTime();
    } else if (dateFilter === '7') {
      from = now - 1000 * 60 * 60 * 24 * 7;
    } else if (dateFilter === '30') {
      from = now - 1000 * 60 * 60 * 24 * 30;
    } else if (dateFilter === 'custom') {
      from = customFrom ? new Date(customFrom).getTime() : null;
      const to = customTo ? new Date(customTo).getTime() + 1000 * 60 * 60 * 24 - 1 : null;
      return items.filter((it) => {
        const dt = new Date(getItemDate(it)).getTime();
        if (Number.isNaN(dt)) return false;
        if (from && dt < from) return false;
        if (to && dt > to) return false;
        return true;
      });
    }

    if (!from) return items;
    return items.filter((it) => {
      const dt = new Date(getItemDate(it)).getTime();
      if (Number.isNaN(dt)) return false;
      return dt >= from;
    });
  };

  // collect filtered results according to type filter
  const results = useMemo(() => {
    let res = [];
    if (typeFilter === 'all' || typeFilter === 'formations') {
      if (matchedFormations === null) {
        // formations not available
      } else if (Array.isArray(matchedFormations)) {
        res = res.concat(matchedFormations.map((f) => ({ __type: 'formation', data: f })));
      }
    }

    // apply date filter
    res = applyDateFilter(res.map(r => ({...r, date: getItemDate(r.data)}))).map(r => r);

    return res;
  }, [matchedFormations, typeFilter, dateFilter, customFrom, customTo]);

  const totalResults = results.length;
  const totalPages = Math.max(1, Math.ceil(totalResults / perPage));

  const pageResults = useMemo(() => {
    const start = (page - 1) * perPage;
    return results.slice(start, start + perPage);
  }, [results, page, perPage]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Résultats de recherche</h1>
        <p className="text-sm text-slate-500">Recherche : "{q}"</p>
      </div>

      <div className="flex items-center gap-3">
        <label className="text-sm">Type :</label>
        <select value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(1); }}>
          <option value="all">Tous</option>
          {availableTypes.includes('formations') && <option value="formations">Formations</option>}
        </select>

        <label className="text-sm">Date :</label>
        <select value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setPage(1); }}>
          <option value="all">Toutes les dates</option>
          <option value="today">Aujourd'hui</option>
          <option value="7">7 derniers jours</option>
          <option value="30">30 derniers jours</option>
          <option value="custom">Date personnalisée</option>
        </select>

        {dateFilter === 'custom' && (
          <div className="flex items-center gap-2">
            <input type="date" value={customFrom} onChange={(e) => setCustomFrom(e.target.value)} />
            <input type="date" value={customTo} onChange={(e) => setCustomTo(e.target.value)} />
          </div>
        )}
      </div>

      {formations === null ? (
        <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6">Cette ressource n'est actuellement disponible côté frontend.</div>
      ) : (
        <>
          {totalResults === 0 ? (
            <div className="rounded-[2rem] border border-slate-200/80 bg-white p-6">{query ? `Aucun résultat trouvé pour "${query}".` : 'Commencez votre recherche...'}</div>
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold">FORMATIONS</h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {results.filter(r => r.__type === 'formation').map((r) => (
                    <Link key={r.data.id} to={`/formations/${r.data.id}`} className="rounded-lg border p-4 bg-white hover:shadow">
                      <h3 className="font-semibold">{r.data.title}</h3>
                      <p className="text-sm text-slate-600">{r.data.category_name}</p>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>Résultats : {totalResults}</div>
                <div className="flex items-center gap-2">
                  <button disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1 border rounded">← Précédent</button>
                  <span>{page} / {totalPages}</span>
                  <button disabled={page >= totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1 border rounded">Suivant →</button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
