import React, { useEffect, useState } from 'react';
import { LoaderCircle, UserCircle2, LockKeyhole, Save } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { getProfile } from '../services/auth.service';

export default function ProfilePage() {
  const { user, loading, updateUser, changePassword } = useAuthStore();
  const [form, setForm] = useState({ first_name: '', last_name: '', email: '', phone: '', address: '' });
  const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [errors, setErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [message, setMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profile = await getProfile();
        setForm({
          first_name: profile.first_name || '',
          last_name: profile.last_name || '',
          email: profile.email || '',
          phone: profile.phone || '',
          address: profile.address || '',
        });
      } catch (error) {
        setMessage(error.message || 'Impossible de charger le profil.');
      } finally {
        setPageLoading(false);
      }
    };

    fetchData();
  }, []);

  const validateProfile = () => {
    const nextErrors = {};
    if (!form.first_name.trim()) nextErrors.first_name = 'Le prénom est obligatoire.';
    if (!form.last_name.trim()) nextErrors.last_name = 'Le nom est obligatoire.';
    if (!form.email.trim()) nextErrors.email = 'L’email est obligatoire.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) nextErrors.email = 'Email invalide.';
    if (!form.phone.trim()) nextErrors.phone = 'Le téléphone est obligatoire.';
    if (!form.address.trim()) nextErrors.address = 'L’adresse est obligatoire.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const validatePassword = () => {
    const nextErrors = {};
    if (!passwordForm.current_password) nextErrors.current_password = 'Le mot de passe actuel est requis.';
    if (!passwordForm.new_password) nextErrors.new_password = 'Le nouveau mot de passe est requis.';
    else if (passwordForm.new_password.length < 6) nextErrors.new_password = 'Au moins 6 caractères.';
    if (!passwordForm.confirm_password) nextErrors.confirm_password = 'La confirmation est requise.';
    else if (passwordForm.confirm_password !== passwordForm.new_password) nextErrors.confirm_password = 'La confirmation ne correspond pas.';
    setPasswordErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    if (!validateProfile()) return;
    try {
      const updatedUser = await updateUser(form);
      setMessage('Profil mis à jour avec succès.');
      if (updatedUser) {
        setForm({
          first_name: updatedUser.first_name || '',
          last_name: updatedUser.last_name || '',
          email: updatedUser.email || '',
          phone: updatedUser.phone || '',
          address: updatedUser.address || '',
        });
      }
    } catch (error) {
      setMessage(error.message || 'Échec de la mise à jour du profil.');
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordMessage('');
    if (!validatePassword()) return;
    try {
      await changePassword({ current_password: passwordForm.current_password, new_password: passwordForm.new_password, confirm_password: passwordForm.confirm_password });
      setPasswordMessage('Mot de passe mis à jour avec succès.');
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (error) {
      setPasswordMessage(error.message || 'Échec du changement de mot de passe.');
    }
  };

  if (pageLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600">Profil</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Informations personnelles</h2>
            <p className="mt-2 text-sm text-slate-500">Consultez et mettez à jour vos informations depuis votre espace personnel.</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
            <UserCircle2 size={24} className="text-blue-600" />
            <div>
              <p className="font-semibold text-slate-900">{user?.first_name || ''} {user?.last_name || ''}</p>
              <p className="text-sm text-slate-500">{user?.role_name || user?.role || ''}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={handleProfileSubmit} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <Save size={20} className="text-blue-600" />
            <h3 className="text-lg font-semibold text-slate-900">Modifier le profil</h3>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Prénom</label>
              <input value={form.first_name} onChange={(e) => setForm({ ...form, first_name: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
              {errors.first_name ? <p className="mt-2 text-sm text-red-600">{errors.first_name}</p> : null}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Nom</label>
              <input value={form.last_name} onChange={(e) => setForm({ ...form, last_name: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
              {errors.last_name ? <p className="mt-2 text-sm text-red-600">{errors.last_name}</p> : null}
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
            {errors.email ? <p className="mt-2 text-sm text-red-600">{errors.email}</p> : null}
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Téléphone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
              {errors.phone ? <p className="mt-2 text-sm text-red-600">{errors.phone}</p> : null}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Adresse</label>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
              {errors.address ? <p className="mt-2 text-sm text-red-600">{errors.address}</p> : null}
            </div>
          </div>

          {message ? <div className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${message.includes('succès') ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-600'}`}>{message}</div> : null}

          <button type="submit" disabled={loading} className="mt-6 flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 font-medium text-white transition hover:bg-blue-700 disabled:opacity-70">
            {loading ? <LoaderCircle className="animate-spin" size={18} /> : <Save size={18} />}
            {loading ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </form>

        <form onSubmit={handlePasswordSubmit} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <LockKeyhole size={20} className="text-blue-600" />
            <h3 className="text-lg font-semibold text-slate-900">Changer le mot de passe</h3>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Mot de passe actuel</label>
            <input type="password" value={passwordForm.current_password} onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
            {passwordErrors.current_password ? <p className="mt-2 text-sm text-red-600">{passwordErrors.current_password}</p> : null}
          </div>

          <div className="mt-4">
            <label className="mb-2 block text-sm font-medium text-slate-700">Nouveau mot de passe</label>
            <input type="password" value={passwordForm.new_password} onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
            {passwordErrors.new_password ? <p className="mt-2 text-sm text-red-600">{passwordErrors.new_password}</p> : null}
          </div>

          <div className="mt-4">
            <label className="mb-2 block text-sm font-medium text-slate-700">Confirmer</label>
            <input type="password" value={passwordForm.confirm_password} onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })} className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm" />
            {passwordErrors.confirm_password ? <p className="mt-2 text-sm text-red-600">{passwordErrors.confirm_password}</p> : null}
          </div>

          {passwordMessage ? <div className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${passwordMessage.includes('succès') ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-600'}`}>{passwordMessage}</div> : null}

          <button type="submit" disabled={loading} className="mt-6 flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 font-medium text-white transition hover:bg-slate-800 disabled:opacity-70">
            {loading ? <LoaderCircle className="animate-spin" size={18} /> : <LockKeyhole size={18} />}
            {loading ? 'Traitement...' : 'Mettre à jour'}
          </button>
        </form>
      </div>
    </div>
  );
}
