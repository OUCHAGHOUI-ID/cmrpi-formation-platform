import { Link } from 'react-router-dom';

export default function Forbidden() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-12 text-slate-900">
      <div className="w-full max-w-3xl rounded-[2rem] border border-slate-200 bg-white p-10 shadow-xl shadow-slate-900/5">
        <div className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-orange-500">403</p>
          <h1 className="mt-4 text-4xl font-semibold text-slate-950">Accès refusé</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">Vous n'avez pas les autorisations nécessaires pour accéder à cette page.</p>
        </div>
        <div className="space-y-4 text-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-3xl bg-blue-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
