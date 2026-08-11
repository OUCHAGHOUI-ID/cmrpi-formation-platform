import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Clock, CreditCard, FileText, GraduationCap, Users, Zap } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import AdminHeader from './components/AdminHeader';
import { getDashboard } from '../../services/dashboard.service';

const cardConfig = [
  {
    key: 'users',
    label: 'Utilisateurs',
    icon: Users,
    bg: 'from-[#0C3C80] to-[#16478B]',
    accent: 'bg-blue-50',
  },
  {
    key: 'formations',
    label: 'Formations',
    icon: GraduationCap,
    bg: 'from-[#117C7A] to-[#159E9C]',
    accent: 'bg-teal-50',
  },
  {
    key: 'sessions',
    label: 'Sessions',
    icon: Clock,
    bg: 'from-[#5C3EB4] to-[#6C4EE0]',
    accent: 'bg-violet-50',
  },
  {
    key: 'registrations',
    label: 'Inscriptions',
    icon: FileText,
    bg: 'from-[#CB7C33] to-[#E08B3D]',
    accent: 'bg-orange-50',
  },
  {
    key: 'payments',
    label: 'Paiements',
    icon: CreditCard,
    bg: 'from-[#B63838] to-[#D54444]',
    accent: 'bg-red-50',
  },
  {
    key: 'certificates',
    label: 'Certificats',
    icon: Zap,
    bg: 'from-[#1E7F3A] to-[#2EA651]',
    accent: 'bg-emerald-50',
  },
];

function formatMonthLabel(monthValue) {
  try {
    const date = new Date(`${monthValue}-01`);
    return format(date, 'MMM', { locale: fr });
  } catch {
    return monthValue;
  }
}

function formatFrenchDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return format(date, 'dd/MM/yyyy', { locale: fr });
}

function formatMAD(amount) {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'MAD',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await getDashboard();
        setDashboard(data);
      } catch (err) {
        setError(err.message || 'Impossible de charger les données du dashboard.');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const registrationSeries = useMemo(() => {
    if (!dashboard?.monthlyRegistrations) return [];
    return dashboard.monthlyRegistrations.map((item) => ({
      month: formatMonthLabel(item.month),
      'Inscriptions': item.count,
      rawMonth: item.month,
    }));
  }, [dashboard]);

  const paymentSeries = useMemo(() => {
    if (!dashboard?.monthlyPayments) return [];
    return dashboard.monthlyPayments.map((item) => ({
      month: formatMonthLabel(item.month),
      Montant: item.totalAmount,
      rawMonth: item.month,
    }));
  }, [dashboard]);

  const categorySeries = useMemo(() => {
    if (!dashboard?.formationByCategory) return [];
    return dashboard.formationByCategory.map((item) => ({
      name: item.categoryName,
      value: item.formationCount,
    }));
  }, [dashboard]);

  const totalFormationsByCategory = useMemo(() => {
    if (!categorySeries.length) return 0;
    return categorySeries.reduce((total, item) => total + item.value, 0);
  }, [categorySeries]);

  const upcomingSessions = dashboard?.upcomingSessions || [];

  return (
    <div className="space-y-6 pb-6">
      <AdminHeader />

      <section className="rounded-[2rem] border border-slate-200/80 bg-white p-8 shadow-sm shadow-slate-200/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-slate-400">Vue d'ensemble de la plateforme CMRPI</p>
            <h1 className="text-3xl font-semibold text-slate-950 sm:text-4xl">Vue d'ensemble de la plateforme CMRPI</h1>
            <p className="text-sm text-slate-500">
              {format(new Date(), "EEEE d MMMM yyyy", { locale: fr })}
            </p>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="space-y-6 animate-pulse">
          <div className="h-28 rounded-[2rem] bg-slate-100" />
          <div className="grid gap-5 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-36 rounded-[2rem] bg-slate-100" />
            ))}
          </div>
          <div className="grid gap-6 xl:grid-cols-[1.3fr_0.9fr]">
            <div className="h-96 rounded-[2rem] bg-slate-100" />
            <div className="h-96 rounded-[2rem] bg-slate-100" />
          </div>
          <div className="h-[420px] rounded-[2rem] bg-slate-100" />
        </div>
      ) : error ? (
        <div className="rounded-[2rem] border border-red-200 bg-red-50 p-6 text-red-700">
          <p className="font-semibold">Impossible de charger les données du dashboard.</p>
          <p className="mt-2 text-sm">{error}</p>
        </div>
      ) : (
        <>
          <div className="grid gap-5 xl:grid-cols-5">
            {cardConfig.map((card) => {
              const Icon = card.icon;
              const value = dashboard?.[card.key] ?? 0;
              return (
                <article key={card.key} className={`group rounded-[2rem] border border-slate-200/80 bg-gradient-to-br ${card.bg} p-6 shadow-lg shadow-slate-300/10 transition hover:-translate-y-0.5`}>
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-white/15 text-white shadow-inner shadow-white/10">
                      <Icon size={22} />
                    </div>
                    <div className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-white/90">{card.label}</div>
                  </div>
                  <div className="mt-8">
                    <p className="text-4xl font-semibold text-white">{value.toLocaleString('fr-FR')}</p>
                    <p className="mt-2 text-sm text-white/80">{card.label}</p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-400">Évolution des inscriptions</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-950">Évolution des inscriptions</h2>
                  <p className="text-sm text-slate-500">6 derniers mois</p>
                </div>
              </div>
              <div className="mt-6 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={registrationSeries} margin={{ top: 10, right: 24, bottom: 0, left: -12 }}>
                    <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} allowDecimals={false} />
                    <Tooltip formatter={(value) => [value, 'Inscriptions']} contentStyle={{ borderRadius: 16, border: '1px solid #E2E8F0' }} />
                    <Line type="monotone" dataKey="Inscriptions" stroke="#0C3C80" strokeWidth={3} dot={{ r: 4, fill: '#0C3C80' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-400">Paiements mensuels</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-950">Paiements mensuels</h2>
                  <p className="text-sm text-slate-500">6 derniers mois (MAD)</p>
                </div>
              </div>
              <div className="mt-6 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={paymentSeries} margin={{ top: 10, right: 24, bottom: 0, left: -12 }}>
                    <CartesianGrid stroke="#E2E8F0" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(value) => `${value / 1000}k`} />
                    <Tooltip formatter={(value) => [formatMAD(value), 'Paiements']} contentStyle={{ borderRadius: 16, border: '1px solid #E2E8F0' }} />
                    <Bar dataKey="Montant" radius={[12, 12, 0, 0]} fill="#0C3C80" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
            <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-400">Formations par catégorie</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-950">Formations par catégorie</h2>
                </div>
                <div className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">Total {totalFormationsByCategory}</div>
              </div>
              <div className="mt-6 flex min-h-[320px] flex-col gap-5 lg:flex-row lg:items-center">
                <div className="h-72 w-full lg:w-1/2">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={categorySeries} dataKey="value" nameKey="name" innerRadius={60} outerRadius={96} paddingAngle={4} cornerRadius={12}>
                        {categorySeries.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={['#0C3C80', '#117C7A', '#5C3EB4', '#CB7C33', '#B63838', '#1E7F3A'][index % 6]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [value, 'Formations']} contentStyle={{ borderRadius: 16, border: '1px solid #E2E8F0' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3 lg:w-1/2">
                  {categorySeries.map((item, index) => {
                    const color = ['#0C3C80', '#117C7A', '#5C3EB4', '#CB7C33', '#B63838', '#1E7F3A'][index % 6];
                    return (
                      <div key={item.name} className="flex items-center justify-between gap-4 rounded-3xl border border-slate-200/70 bg-slate-50 px-4 py-4">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-3.5 w-3.5 rounded-full" style={{ backgroundColor: color }} />
                          <span className="text-sm font-semibold text-slate-900">{item.name}</span>
                        </div>
                        <span className="text-sm font-semibold text-slate-700">{item.value}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.28em] text-slate-400">Sessions à venir</p>
                  <h2 className="mt-2 text-2xl font-semibold text-slate-950">Sessions à venir</h2>
                </div>
                <span className="rounded-full bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700">{upcomingSessions.length} sessions</span>
              </div>
              <div className="mt-6 overflow-hidden rounded-[1.75rem] border border-slate-200">
                <div className="hidden grid-cols-[2.4fr_0.9fr_0.9fr_0.9fr_0.9fr_0.9fr_0.9fr] gap-4 bg-slate-50 px-4 py-4 text-xs uppercase tracking-[0.25em] text-slate-500 md:grid">
                  <span>Formation</span>
                  <span>Date début</span>
                  <span>Date fin</span>
                  <span>Capacité</span>
                  <span>Places disponibles</span>
                  <span>Lieu</span>
                  <span>Statut</span>
                </div>
                <div className="grid gap-4 bg-white px-4 py-4 md:px-0">
                  {upcomingSessions.length === 0 ? (
                    <div className="p-6 text-sm text-slate-500">Aucune session à venir disponible.</div>
                  ) : (
                    upcomingSessions.map((session, index) => (
                      <div key={`${session.formationTitle}-${session.startDate}-${index}`} className="grid gap-3 border-b border-slate-200 pb-4 last:border-b-0 last:pb-0 md:grid-cols-[2.4fr_0.9fr_0.9fr_0.9fr_0.9fr_0.9fr_0.9fr] md:items-center md:px-4 md:py-4">
                        <div className="space-y-1 overflow-hidden">
                          <div className="truncate text-sm font-semibold text-slate-950">{session.formationTitle}</div>
                          {session.formationDescription ? (
                            <div className="truncate text-sm text-slate-500">{session.formationDescription}</div>
                          ) : null}
                        </div>
                        <div className="text-sm text-slate-700">{formatFrenchDate(session.startDate)}</div>
                        <div className="text-sm text-slate-700">{formatFrenchDate(session.endDate)}</div>
                        <div className="text-sm text-slate-700">{session.maxPlaces}</div>
                        <div className="text-sm text-slate-700">{session.availablePlaces}</div>
                        <div className="text-sm text-slate-700">{session.location}</div>
                        <div>
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${session.status?.toLowerCase().includes('ouverte') ? 'bg-emerald-100 text-emerald-700' : session.status?.toLowerCase().includes('terminée') || session.status?.toLowerCase().includes('terminee') ? 'bg-slate-100 text-slate-700' : 'bg-slate-100 text-slate-700'}`}>
                            {session.status}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
