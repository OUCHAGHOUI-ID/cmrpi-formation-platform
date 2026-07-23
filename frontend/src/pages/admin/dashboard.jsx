import { ArrowUpRight, CheckCircle2, CreditCard, Users } from 'lucide-react';
import AdminHeader from './components/AdminHeader';

const metrics = [
  { label: 'Utilisateurs actifs', value: '1 324', icon: Users, delta: '+8,5%' },
  { label: 'Inscriptions', value: '278', icon: CheckCircle2, delta: '+14,2%' },
  { label: 'Revenus', value: '39 400 €', icon: CreditCard, delta: '+6,9%' },
];

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <AdminHeader />

      <div className="rounded-[2rem] border border-slate-200/80 bg-white p-8 shadow-[0_40px_120px_-80px_rgba(15,23,42,0.15)] transition-transform duration-300 hover:-translate-y-1">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-orange-500">Espace administrateur</p>
            <h1 className="text-4xl font-semibold text-slate-950 sm:text-5xl">Bienvenue dans l'Espace Administrateur CMRPI</h1>
            <p className="max-w-2xl text-sm leading-7 text-slate-500">Surveillez les performances de la plateforme, gérez les accès et consultez les indicateurs clés en temps réel.</p>
          </div>
          <div className="inline-flex items-center rounded-[1.75rem] bg-[#1E3A8A] px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-[#0f172a]/20">
            Statut du système · <span className="ml-2 text-emerald-400">En ligne</span>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article key={metric.label} className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-center justify-between gap-4">
                <div className="rounded-3xl bg-[#1E3A8A] p-3 text-white shadow-lg shadow-[#0f172a]/15">
                  <Icon size={20} />
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] text-slate-500">{metric.delta}</span>
              </div>
              <p className="mt-6 text-sm uppercase tracking-[0.2em] text-slate-500">{metric.label}</p>
              <p className="mt-3 text-3xl font-semibold text-slate-950">{metric.value}</p>
            </article>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4 pb-4">
            <div>
              <p className="text-sm font-semibold text-slate-500">Vue rapide</p>
              <h2 className="text-xl font-semibold text-slate-950">Activités récentes</h2>
            </div>
            <button className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800">
              Voir tout <ArrowUpRight size={16} />
            </button>
          </div>
          <div className="space-y-4">
            <div className="rounded-3xl bg-slate-50 p-4 transition hover:bg-slate-100">
              <p className="text-sm font-semibold text-slate-900">Nouveau cours ajouté</p>
              <p className="mt-1 text-sm text-slate-500">La formation “Product Management” a été publiée avec succès.</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 transition hover:bg-slate-100">
              <p className="text-sm font-semibold text-slate-900">Inscription validée</p>
              <p className="mt-1 text-sm text-slate-500">Un nouvel apprenant s’est inscrit à la session de mai.</p>
            </div>
            <div className="rounded-3xl bg-slate-50 p-4 transition hover:bg-slate-100">
              <p className="text-sm font-semibold text-slate-900">Système stable</p>
              <p className="mt-1 text-sm text-slate-500">Aucune alerte critique détectée dans les dernières 24 heures.</p>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <p className="text-sm uppercase tracking-[0.3em] text-orange-500">Priorités</p>
          <h2 className="mt-3 text-xl font-semibold text-slate-950">Actions recommandées</h2>
          <div className="mt-6 space-y-4">
            <button className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-100">Vérifier les nouvelles inscriptions</button>
            <button className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-100">Consulter les demandes de certificats</button>
            <button className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-5 py-4 text-left text-sm font-semibold text-slate-900 transition hover:bg-slate-100">Mettre à jour les paramètres de notification</button>
          </div>
        </section>
      </div>
    </div>
  );
}
