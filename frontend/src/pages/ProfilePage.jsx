import React, { useEffect, useState, useRef } from 'react';
import { LoaderCircle, LockKeyhole, Save } from 'lucide-react';
import { getProfile, updateProfile, changePassword } from '../services/profileService';

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    address: '',
    profile_image: '',
    role: '',
  });
  const [passwordForm, setPasswordForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [errors, setErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [message, setMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [pageLoading, setPageLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const fileInputRef = useRef(null);
  const [profileFile, setProfileFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [photoUploading, setPhotoUploading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile();
        setProfile({
          first_name: data.first_name || '',
          last_name: data.last_name || '',
          email: data.email || '',
          phone: data.phone || '',
          address: data.address || '',
          profile_image: data.profile_image || '',
          role: data.role || data.role_name || '',
        });
      } catch (error) {
        console.error('GET /api/profile error:', error.response?.data || error);
        setMessage(error.response?.data?.message || error.message || 'Impossible de charger le profil.');
      } finally {
        setPageLoading(false);
      }
    };

    fetchProfile();
  }, []);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const validateProfile = () => {
    const nextErrors = {};
    if (!profile.first_name.trim()) nextErrors.first_name = 'Le prénom est requis.';
    if (!profile.last_name.trim()) nextErrors.last_name = 'Le nom est requis.';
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

    setSubmitLoading(true);
    try {
      const updated = await updateProfile({
        first_name: profile.first_name,
        last_name: profile.last_name,
        phone: profile.phone,
        address: profile.address,
        profile_image: profile.profile_image,
      });
      console.log('Profile update response:', updated);

      setProfile((prev) => ({ ...prev, ...updated }));
      setMessage('Profil mis à jour avec succès.');
    } catch (error) {
      console.error('PUT /api/profile error:', error.response?.data || error);
      setMessage(error.response?.data?.message || error.message || 'Échec de la mise à jour du profil.');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordMessage('');
    if (!validatePassword()) return;

    setPasswordLoading(true);
    try {
      const result = await changePassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password,
      });
      setPasswordMessage(result.message || 'Mot de passe modifié avec succès.');
      setPasswordForm({ current_password: '', new_password: '', confirm_password: '' });
    } catch (error) {
      setPasswordMessage(error.message || 'Échec du changement de mot de passe.');
    } finally {
      setPasswordLoading(false);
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
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600">Mon profil</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Informations personnelles</h2>
            <p className="mt-2 text-sm text-slate-500">Vérifiez et mettez à jour vos informations depuis votre espace personnel.</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 px-4 py-3">
            {profile.profile_image ? (
              <img src={profile.profile_image} alt="Photo de profil" className="h-11 w-11 rounded-full object-cover" />
            ) : (
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-500 text-sm font-semibold text-white">
                {`${profile.first_name?.[0] || ''}${profile.last_name?.[0] || ''}`.toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-semibold text-slate-900">{`${profile.first_name} ${profile.last_name}`.trim()}</p>
              <p className="text-sm uppercase tracking-[0.24em] text-orange-500">{profile.role}</p>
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
              <input
                value={profile.first_name}
                onChange={(e) => setProfile({ ...profile, first_name: e.target.value })}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
              />
              {errors.first_name ? <p className="mt-2 text-sm text-red-600">{errors.first_name}</p> : null}
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Nom</label>
              <input
                value={profile.last_name}
                onChange={(e) => setProfile({ ...profile, last_name: e.target.value })}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
              />
              {errors.last_name ? <p className="mt-2 text-sm text-red-600">{errors.last_name}</p> : null}
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
            <input
              type="email"
              value={profile.email}
              readOnly
              className="w-full rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500"
            />
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Téléphone</label>
              <input
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Adresse</label>
              <input
                value={profile.address}
                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-2 block text-sm font-medium text-slate-700">Photo de profil</label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setProfileFile(file);
                if (file) {
                  const url = URL.createObjectURL(file);
                  setPreviewUrl(url);
                } else {
                  setPreviewUrl('');
                }
              }}
              className="hidden"
            />
            <div className="flex items-start gap-4">
              <div className="h-20 w-20 overflow-hidden rounded-full bg-slate-100">
                {(previewUrl || profile.profile_image) ? (
                  <img src={previewUrl || profile.profile_image} alt="Aperçu" className="h-20 w-20 object-cover" />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center text-sm font-semibold text-slate-600">
                    {`${profile.first_name?.[0] || ''}${profile.last_name?.[0] || ''}`.toUpperCase()}
                  </div>
                )}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm text-slate-800 hover:bg-slate-50"
                  >
                    📁 Choisir une image
                  </button>
                  <span className="text-sm text-slate-500">{profileFile ? profileFile.name : 'Aucun fichier choisi'}</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">Formats acceptés : JPG, JPEG, PNG, WebP. Taille max 5 MB.</p>
                <div className="mt-2 flex items-center gap-3">
                  {profileFile ? (
                    <>
                      <button
                        type="button"
                        onClick={() => { setProfileFile(null); setPreviewUrl(''); }}
                        className="inline-block rounded-2xl border border-red-200 px-3 py-1 text-sm text-red-600"
                      >
                        Supprimer
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          // handlePhotoUpload
                          setMessage('');
                          if (!profileFile) {
                            setMessage('Aucune image sélectionnée.');
                            return;
                          }
                          if (!profileFile.type.startsWith('image/')) {
                            setMessage("Le fichier sélectionné n'est pas une image.");
                            return;
                          }
                          const maxSize = 5 * 1024 * 1024;
                          if (profileFile.size > maxSize) {
                            setMessage('Taille max autorisée : 5 MB.');
                            return;
                          }
                          setPhotoUploading(true);
                          try {
                            const formData = new FormData();
                            formData.append('photo', profileFile);
                            const updated = await updateProfile(formData);
                            console.log('Profile photo upload response:', updated);
                            setProfile((prev) => ({ ...prev, ...updated }));
                            setMessage('Photo mise à jour avec succès.');
                            setProfileFile(null);
                            setPreviewUrl('');
                          } catch (error) {
                              console.error('PUT /api/profile (photo) error:', error.response?.data || error);
                              setMessage(error.response?.data?.message || error.message || "Échec de l'upload de la photo.");
                          } finally {
                            setPhotoUploading(false);
                          }
                        }}
                        disabled={photoUploading}
                        className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-3 py-1 text-sm font-medium text-white disabled:opacity-70"
                      >
                        {photoUploading ? 'Envoi...' : 'Enregistrer la photo'}
                      </button>
                    </>
                  ) : null}
                </div>
              </div>
            </div>
          </div>

          {message ? (
            <div className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${message.includes('succès') ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-600'}`}>
              {message}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitLoading}
            className="mt-6 flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitLoading ? <LoaderCircle className="animate-spin" size={18} /> : <Save size={18} />}
            {submitLoading ? 'Enregistrement...' : 'Modifier le profil'}
          </button>
        </form>

        <form onSubmit={handlePasswordSubmit} className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-6 flex items-center gap-3">
            <LockKeyhole size={20} className="text-blue-600" />
            <h3 className="text-lg font-semibold text-slate-900">Changer le mot de passe</h3>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">Mot de passe actuel</label>
            <input
              type="password"
              value={passwordForm.current_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, current_password: e.target.value })}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
            />
            {passwordErrors.current_password ? <p className="mt-2 text-sm text-red-600">{passwordErrors.current_password}</p> : null}
          </div>

          <div className="mt-4">
            <label className="mb-2 block text-sm font-medium text-slate-700">Nouveau mot de passe</label>
            <input
              type="password"
              value={passwordForm.new_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, new_password: e.target.value })}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
            />
            {passwordErrors.new_password ? <p className="mt-2 text-sm text-red-600">{passwordErrors.new_password}</p> : null}
          </div>

          <div className="mt-4">
            <label className="mb-2 block text-sm font-medium text-slate-700">Confirmer le mot de passe</label>
            <input
              type="password"
              value={passwordForm.confirm_password}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirm_password: e.target.value })}
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm"
            />
            {passwordErrors.confirm_password ? <p className="mt-2 text-sm text-red-600">{passwordErrors.confirm_password}</p> : null}
          </div>

          {passwordMessage ? (
            <div className={`mt-4 rounded-2xl border px-4 py-3 text-sm ${passwordMessage.includes('succès') ? 'border-green-200 bg-green-50 text-green-700' : 'border-red-200 bg-red-50 text-red-600'}`}>
              {passwordMessage}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={passwordLoading}
            className="mt-6 flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {passwordLoading ? <LoaderCircle className="animate-spin" size={18} /> : <LockKeyhole size={18} />}
            {passwordLoading ? 'Traitement...' : 'Changer le mot de passe'}
          </button>
        </form>
      </div>
    </div>
  );
}
