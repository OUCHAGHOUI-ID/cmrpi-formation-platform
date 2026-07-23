import { useState } from 'react';
import { ShieldCheck, Globe2, Bell, Cpu, Save, Lock, ArrowRight } from 'lucide-react';
import AdminHeader from './components/AdminHeader';

const settingsData = {
  organization: {
    name: 'CMRPI',
    website: 'https://cmrpi.ma',
    email: 'contact@cmrpi.ma',
    phone: '+212 5 22 33 44 55',
    address: '123 Bd Mohammed V, Casablanca 20000, Maroc',
  },
  social: {
    facebook: 'https://facebook.com/cmrpi',
    linkedin: 'https://linkedin.com/cmrpi',
    twitter: 'https://twitter.com/cmrpi',
    youtube: 'https://youtube.com/cmrpi',
  },
};

const featureToggles = [
  { label: 'Mode maintenance', key: 'maintenance' },
  { label: 'Activer les notifications', key: 'notifications' },
  { label: 'Autoriser les inscriptions', key: 'registrations' },
  { label: 'Validation automatique', key: 'autoValidation' },
];

const appearanceOptions = [
  { label: 'Mode clair', key: 'light' },
  { label: 'Mode sombre', key: 'dark' },
  { label: 'Mode système', key: 'system' },
];

export default function SettingsPage() {
  const [toggles, setToggles] = useState({
    maintenance: false,
    notifications: true,
    registrations: true,
    autoValidation: false,
  });
  const [appearance, setAppearance] = useState('light');

  const handleToggle = (key) => setToggles((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="space-y-6">
      <AdminHeader />
      <div className="rounded-[2rem] border border-slate-200/80 bg-white p-8 shadow-[0_24px_80px_-60px_rgba(15,23,42,0.24)]">
        <p className="text-sm font-semibold uppercase tracking-[0.35em] text-orange-500">Paramètres de la plateforme</p>
        <h1 className="mt-3 text-4xl font-semibold text-slate-950">Configuration générale du CMRPI</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-500">Gérez les informations de l’organisation, les réseaux sociaux, la sécurité, l’apparence et les sauvegardes depuis un seul endroit.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[2rem] border border-slate-200/80 bg-white p-8 shadow-[0_24px_80px_-60px_rgba(15,23,42,0.08)]">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Informations de l'organisation</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">Coordonnées</h2>
            </div>
            <ShieldCheck className="h-8 w-8 text-orange-500" />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-600">Nom organisation</label>
              <input className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100" value={settingsData.organization.name} readOnly />
            </div>
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-600">Site web</label>
              <input className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100" value={settingsData.organization.website} readOnly />
            </div>
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-600">Email</label>
              <input className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100" value={settingsData.organization.email} readOnly />
            </div>
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-600">Téléphone</label>
              <input className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100" value={settingsData.organization.phone} readOnly />
            </div>
            <div className="lg:col-span-2 space-y-3">
              <label className="text-sm font-medium text-slate-600">Adresse</label>
              <input className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100" value={settingsData.organization.address} readOnly />
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Réseaux sociaux</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">Liens publics</h2>
            </div>
            <Globe2 className="h-8 w-8 text-blue-700" />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {Object.entries(settingsData.social).map(([name, value]) => (
              <div key={name} className="space-y-3">
                <label className="text-sm font-medium text-slate-600">{name.charAt(0).toUpperCase() + name.slice(1)}</label>
                <input className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100" value={value} readOnly />
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Sécurité</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">Changer le mot de passe administrateur</h2>
            </div>
            <Lock className="h-8 w-8 text-orange-500" />
          </div>
          <div className="grid gap-4">
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-600">Nouveau mot de passe</label>
              <input type="password" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100" placeholder="••••••••" />
            </div>
            <div className="space-y-3">
              <label className="text-sm font-medium text-slate-600">Confirmation</label>
              <input type="password" className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100" placeholder="••••••••" />
            </div>
            <button className="mt-2 inline-flex items-center justify-center gap-2 rounded-3xl bg-blue-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/10 transition hover:-translate-y-0.5 hover:bg-blue-800">
              Mettre à jour
            </button>
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Paramètres système</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">Contrôles d’activation</h2>
            </div>
            <Cpu className="h-8 w-8 text-slate-800" />
          </div>
          <div className="space-y-4">
            {featureToggles.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => handleToggle(item.key)}
                className="flex items-center justify-between rounded-3xl border border-slate-200 bg-slate-50 px-4 py-4 text-left transition hover:bg-slate-100"
              >
                <div>
                  <p className="font-semibold text-slate-950">{item.label}</p>
                  <p className="text-sm text-slate-500">{toggles[item.key] ? 'Actif' : 'Inactif'}</p>
                </div>
                <span className={`inline-flex h-8 w-16 items-center rounded-full p-1 transition ${toggles[item.key] ? 'bg-blue-700' : 'bg-slate-200'}`}>
                  <span className={`h-6 w-6 rounded-full bg-white shadow-sm transition ${toggles[item.key] ? 'translate-x-8' : 'translate-x-0'}`} />
                </span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <section className="space-y-6 rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Apparence</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-950">Préférences du thème</h2>
          </div>
          <div className="rounded-3xl bg-slate-50 px-4 py-3 text-sm font-semibold uppercase tracking-[0.25em] text-slate-600">Sélection actuelle : {appearance.replace(/^[a-z]/, (m) => m.toUpperCase())}</div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {appearanceOptions.map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setAppearance(option.key)}
              className={`rounded-[1.5rem] border px-5 py-4 text-sm font-semibold transition ${appearance === option.key ? 'border-orange-400 bg-orange-50 text-slate-950 shadow-lg shadow-orange-200/70' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:bg-slate-100'}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-500">Sauvegarde</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-950">Protection des données</h2>
          </div>
          <Save className="h-8 w-8 text-emerald-500" />
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-3xl bg-slate-50 p-5">
            <p className="text-sm text-slate-500">Dernière sauvegarde</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">Aujourd’hui · 10:42</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-5">
            <p className="text-sm text-slate-500">Taille</p>
            <p className="mt-2 text-lg font-semibold text-slate-950">2,4 GB</p>
          </div>
          <div className="rounded-3xl bg-slate-50 p-5">
            <p className="text-sm text-slate-500">Statut</p>
            <p className="mt-2 text-lg font-semibold text-emerald-600">Succes</p>
          </div>
        </div>
        <button className="mt-6 inline-flex items-center gap-2 rounded-3xl bg-blue-900 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-blue-800">
          <ArrowRight size={18} />
          Créer une sauvegarde
        </button>
      </section>
    </div>
  );
}
