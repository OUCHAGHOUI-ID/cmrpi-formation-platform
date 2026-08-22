import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Loader2, Mail, MessageSquare, Settings, Smartphone, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { deleteAccount } from '../../services/auth.service';
import { useAuthStore } from '../../store/authStore';

const notificationItems = [
  {
    key: 'notification_email',
    title: 'Notifications par email',
    description: 'Recevez les mises à jour par email',
    icon: Mail,
  },
  {
    key: 'notification_sms',
    title: 'Notifications SMS',
    description: 'Recevez les alertes par SMS',
    icon: MessageSquare,
  },
  {
    key: 'notification_push',
    title: 'Notifications push',
    description: 'Notifications dans le navigateur',
    icon: Bell,
  },
];

function PreferenceToggle({ checked, onChange, label, saving }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      disabled={saving}
      className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors focus:outline-none focus:ring-2 focus:ring-orange-300 focus:ring-offset-2 disabled:cursor-wait disabled:opacity-70 ${checked ? 'bg-orange-500' : 'bg-slate-300'}`}
    >
      <span className={`h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${checked ? 'translate-x-6' : 'translate-x-0'}`} />
      {saving && <Loader2 size={14} className="absolute -right-6 animate-spin text-slate-500" />}
    </button>
  );
}

export default function ParametresApprenant() {
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState({});
  const [saveErrors, setSaveErrors] = useState({});
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  const loadPreferences = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/me/preferences');
      setPreferences(response.data?.data || response.data);
    } catch (requestError) {
      setPreferences(null);
      setError(requestError?.message || 'Impossible de charger vos préférences.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPreferences();
  }, []);

  const togglePreference = async (key) => {
    if (!preferences || saving[key]) return;

    const previousValue = Boolean(preferences[key]);
    const nextValue = !previousValue;
    setSaveErrors((current) => ({ ...current, [key]: '' }));
    setPreferences((current) => ({ ...current, [key]: nextValue }));
    setSaving((current) => ({ ...current, [key]: true }));

    try {
      const response = await api.put('/me/preferences', { [key]: nextValue });
      const savedPreferences = response.data?.data || response.data;
      setPreferences((current) => ({ ...current, ...savedPreferences }));
    } catch (requestError) {
      setPreferences((current) => ({ ...current, [key]: previousValue }));
      const message = requestError?.status === 400
        ? 'La préférence sélectionnée est invalide.'
        : requestError?.status >= 500
          ? 'Impossible d’enregistrer cette préférence pour le moment.'
          : requestError?.message || 'Impossible d’enregistrer cette préférence.';
      setSaveErrors((current) => ({ ...current, [key]: message }));
    } finally {
      setSaving((current) => ({ ...current, [key]: false }));
    }
  };

  const openDeleteModal = () => {
    setDeleteError('');
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (!isDeleting) setIsDeleteModalOpen(false);
  };

  const handleDeleteAccount = async () => {
    if (isDeleting) return;

    setIsDeleting(true);
    setDeleteError('');
    try {
      await deleteAccount();
      await logout();
      navigate('/login', { replace: true });
    } catch (requestError) {
      setDeleteError(requestError?.message || 'Impossible de supprimer votre compte pour le moment.');
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6" aria-live="polite">
        <header>
          <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
          <div className="mt-3 h-4 w-72 max-w-full animate-pulse rounded bg-slate-200" />
        </header>
        <div className="rounded-[1.75rem] border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="h-7 w-40 animate-pulse rounded bg-slate-200" />
          <div className="mt-8 space-y-6">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex items-center justify-between gap-5">
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="h-10 w-10 animate-pulse rounded-xl bg-slate-100" />
                  <div className="space-y-2">
                    <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
                    <div className="h-3 w-64 max-w-full animate-pulse rounded bg-slate-100" />
                  </div>
                </div>
                <div className="h-8 w-14 animate-pulse rounded-full bg-slate-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-90 items-center justify-center rounded-[1.75rem] border border-rose-200 bg-rose-50/60 p-8 text-center shadow-sm">
        <div>
          <h1 className="text-xl font-semibold text-rose-900">Impossible de charger vos préférences.</h1>
          <p className="mt-2 text-sm text-rose-800">{error}</p>
          <button type="button" onClick={loadPreferences} className="mt-5 rounded-xl bg-sky-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-sky-800">
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
            <Settings size={21} />
          </div>
          <div>
            <h1 className="text-3xl font-semibold text-slate-950">Paramètres</h1>
            <p className="mt-1 text-sm text-slate-500">Configurez vos préférences de la plateforme</p>
          </div>
        </div>
      </header>

      <section className="rounded-[1.75rem] border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8" aria-labelledby="notifications-title">
        <div className="mb-6 flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
            <Bell size={19} />
          </div>
          <div>
            <h2 id="notifications-title" className="text-xl font-semibold text-sky-900">Notifications</h2>
            <p className="mt-1 text-sm text-slate-500">Choisissez comment vous souhaitez recevoir les informations.</p>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {notificationItems.map(({ key, title, description, icon: Icon }) => (
            <div key={key}>
              <div className="flex items-center justify-between gap-5 py-5 first:pt-0 last:pb-0">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                    <Icon size={18} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900">{title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{description}</p>
                  </div>
                </div>
                <PreferenceToggle
                  checked={Boolean(preferences[key])}
                  onChange={() => togglePreference(key)}
                  label={title}
                  saving={Boolean(saving[key])}
                />
              </div>
              {saveErrors[key] && <p className="pb-5 text-right text-sm text-rose-600">{saveErrors[key]}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-rose-200 bg-rose-50/60 p-6 shadow-sm sm:p-8" aria-labelledby="danger-title">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
            <Trash2 size={19} />
          </div>
          <div className="min-w-0">
            <h2 id="danger-title" className="text-xl font-semibold text-rose-900">Zone dangereuse</h2>
            <p className="mt-2 text-sm text-rose-800">Ces actions sont irréversibles. Procédez avec précaution.</p>
            <button type="button" onClick={openDeleteModal} className="mt-5 inline-flex items-center gap-2 rounded-xl border border-rose-300 bg-white px-4 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100">
              <Trash2 size={17} />
              Supprimer mon compte
            </button>
          </div>
        </div>
      </section>

      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Smartphone size={14} />
        <span>Chaque modification est enregistrée immédiatement.</span>
      </div>

      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-70 flex items-center justify-center bg-slate-950/55 p-4" role="presentation" onMouseDown={closeDeleteModal}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl sm:p-7"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <h2 id="delete-account-title" className="text-xl font-semibold text-slate-950">Supprimer mon compte ?</h2>
            <p className="mt-4 text-sm leading-6 text-slate-600">Cette action désactivera votre compte.</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">Vous pourrez contacter l'administration si nécessaire.</p>
            {deleteError && <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700" role="alert">{deleteError}</p>}
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={closeDeleteModal} disabled={isDeleting} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60">
                Annuler
              </button>
              <button type="button" onClick={handleDeleteAccount} disabled={isDeleting} className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-wait disabled:opacity-70">
                {isDeleting && <Loader2 size={16} className="animate-spin" />}
                {isDeleting ? 'Suppression...' : 'Supprimer'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
