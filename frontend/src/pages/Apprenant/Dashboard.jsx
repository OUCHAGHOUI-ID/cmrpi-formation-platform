import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import dashboardService from '../../services/dashboard.service';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Clipboard, CreditCard, Award, CalendarDays, MapPin } from 'lucide-react';

function formatDateShort(dateString) {
  if (!dateString) return '—';
  try {
    const d = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
    return format(d, 'd MMMM yyyy', { locale: fr });
  } catch (e) {
    return dateString;
  }
}

function formatDateSmall(dateString) {
  if (!dateString) return '—';
  try {
    const d = typeof dateString === 'string' ? parseISO(dateString) : new Date(dateString);
    return format(d, 'd MMM', { locale: fr });
  } catch (e) {
    return dateString;
  }
}

export default function DashboardApprenant() {
  const user = useAuthStore((s) => s.user) || {};
  const firstName = user.first_name || user.firstName || '';

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    dashboardService.getMyDashboard()
      .then((res) => {
        if (!mounted) return;
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err?.message || 'Erreur lors de la récupération des données');
        setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const COLORS = {
    primary: '#0B3D91', // bleu foncé CMRPI
    turquoise: '#06B6D4',
    violet: '#7C3AED',
    orange: '#F59E0B',
    bgLight: '#F7FAFC',
    border: '#E6EDF3',
  };

  const hexToRgba = (hex, alpha = 1) => {
    const h = hex.replace('#', '');
    const bigint = parseInt(h, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const currency = (value) => {
    try {
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'MAD', maximumFractionDigits: 2 }).format(value);
    } catch {
      return `${value} MAD`;
    }
  };

  const upcomingCount = data ? (Array.isArray(data.upcomingSessions) ? data.upcomingSessions.length : Number(data.upcomingSessions || 0)) : 0;

  return (
    <div className="space-y-6 p-4">
      <header>
        <h1 className="text-2xl md:text-3xl font-semibold text-sky-900">{`Bonjour${firstName ? ', ' + firstName : ''} !`} 👋</h1>
        <p className="text-sm text-slate-600">Voici un résumé de votre activité sur la plateforme CMRPI.</p>
      </header>

      {loading && (
        <div className="p-6 bg-white rounded shadow text-center">Chargement du tableau de bord…</div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-800 rounded">{error}</div>
      )}

      {!loading && !error && data && (
        <>
          {/* KPI cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[{
              key: 'inscriptions',
              label: 'INSCRIPTIONS',
              value: data.registrations ?? 0,
              colorFrom: '#06223A',
              colorTo: '#0B3D91',
              Icon: Clipboard,
            }, {
              key: 'paiements',
              label: 'PAIEMENTS',
              value: currency(data.paymentsTotal ?? 0),
              rawValue: data.paymentsTotal ?? 0,
              colorFrom: '#0E7C78',
              colorTo: '#06B6D4',
              Icon: CreditCard,
            }, {
              key: 'certificats',
              label: 'CERTIFICATS',
              value: data.certificates ?? 0,
              colorFrom: '#A96F1A',
              colorTo: '#F59E0B',
              Icon: Award,
            }, {
              key: 'sessions',
              label: 'SESSIONS À VENIR',
              value: Array.isArray(data.upcomingSessions) ? data.upcomingSessions.length : Number(data.upcomingSessions || 0),
              colorFrom: '#5B21B6',
              colorTo: '#7C3AED',
              Icon: CalendarDays,
            }].map((card) => {
              const gradient = `linear-gradient(135deg, ${card.colorFrom} 0%, ${card.colorTo} 100%)`;
              const circles = `radial-gradient(circle at 20% 20%, ${hexToRgba('#FFFFFF', 0.06)} 0px, ${hexToRgba('#FFFFFF', 0.00)} 60px), radial-gradient(circle at 80% 60%, ${hexToRgba('#FFFFFF', 0.05)} 0px, ${hexToRgba('#FFFFFF', 0.00)} 90px)`;
              return (
                <div key={card.key} style={{ backgroundImage: `${circles}, ${gradient}`, border: `1px solid ${hexToRgba('#FFFFFF', 0.06)}`, borderRadius: 14, boxShadow: '0 6px 18px rgba(6,21,40,0.06)', color: '#fff' }} className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm" style={{ color: hexToRgba('#FFFFFF', 0.9) }}>{card.label}</div>
                      <div className="text-3xl font-bold mt-2" style={{ color: '#FFFFFF' }}>{card.value}</div>
                    </div>
                    <div style={{ width: 48, height: 48, display: 'grid', placeItems: 'center', borderRadius: 10, backgroundColor: hexToRgba('#FFFFFF', 0.12), color: '#fff' }}>
                      <card.Icon size={22} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Sessions à venir (affiché seulement s'il y a des sessions) */}
            {upcomingCount > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-5 border border-slate-100">
                <h2 className="text-lg font-semibold text-sky-900">Sessions à venir</h2>
                <div className="mt-4 space-y-3">
                  {Array.isArray(data.upcomingSessions) && data.upcomingSessions.map((s) => {
                    const d = s.startDate ? (typeof s.startDate === 'string' ? parseISO(s.startDate) : new Date(s.startDate)) : null;
                    const day = d ? format(d, 'd', { locale: fr }) : '—';
                    const month = d ? format(d, 'MMMM', { locale: fr }) : '';
                    const statusRaw = (s.status || '').toString().toLowerCase();
                    const isOpen = statusRaw.includes('open') || statusRaw.includes('ouvert') || statusRaw.includes('ouverte');
                    const statusLabel = s.status ? (s.status.charAt(0).toUpperCase() + s.status.slice(1)) : '';
                    const statusClasses = isOpen ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-700';
                    return (
                      <div key={s.sessionId} className="flex items-center gap-4 p-3 bg-white rounded-lg border border-slate-100">
                        <div className="flex-shrink-0">
                          <div className="w-20 h-20 rounded-md bg-slate-50 flex flex-col items-center justify-center border" style={{ borderColor: '#EEF2F7' }}>
                            <div className="text-2xl font-bold text-sky-900">{day}</div>
                            <div className="text-xs text-slate-500 -mt-1">{month}</div>
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="font-semibold text-sky-900 truncate">{s.formationTitle || s.sessionName}</div>
                              {s.formationDescription && (
                                <div className="text-sm text-slate-500 truncate mt-1">{s.formationDescription}</div>
                              )}
                              <div className="mt-3 flex items-center text-sm text-slate-600 gap-4">
                                <span className="inline-flex items-center"><CalendarDays className="mr-2" />{formatDateShort(s.startDate)}</span>
                                <span className="inline-flex items-center"><MapPin className="mr-2" />{s.location || s.sessionName}</span>
                              </div>
                            </div>
                            <div className="ml-4 flex-shrink-0 self-start">
                              {statusLabel && (
                                <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusClasses}`}>
                                  {statusLabel}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Activités récentes */}
            <div className="bg-white rounded-lg shadow-sm p-5 border border-slate-100">
              <h2 className="text-lg font-semibold text-sky-900">Activités récentes</h2>
              <div className="mt-4">
                {Array.isArray(data.recentActivities) && data.recentActivities.length > 0 ? (
                  <ul className="space-y-4">
                    {data.recentActivities.map((a, idx) => (
                      <li key={`${a.type}-${a.refId || idx}`} className="flex items-start space-x-3">
                        <div className="mt-1">
                          {a.type === 'registration' && <Clipboard className="text-sky-600" />}
                          {a.type === 'payment' && <CreditCard className="text-emerald-600" />}
                          {a.type === 'certificate' && <Award className="text-orange-600" />}
                        </div>
                        <div>
                          <div className="text-sm text-slate-800">
                            {a.type === 'registration' && `Inscription à "${a.formationTitle || a.sessionName || 'Formation'}"`}
                            {a.type === 'payment' && `Paiement validé pour "${a.formationTitle || a.sessionName || 'Formation'}" — ${currency(a.amount ?? 0)}`}
                            {a.type === 'certificate' && `Obtention d'un certificat pour "${a.formationTitle || a.sessionName || 'Formation'}"`}
                          </div>
                          <div className="text-xs text-slate-500 mt-1">{formatDateShort(a.date)}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-slate-600">Aucune activité récente.</div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
