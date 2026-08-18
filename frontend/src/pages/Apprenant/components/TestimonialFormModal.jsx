import React, { useEffect, useState } from 'react';
import { X, ImagePlus, Trash2, Star } from 'lucide-react';
import { createTemoignage } from '../../../services/temoignage.service';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

export default function TestimonialFormModal({ isOpen, onClose, onSubmit }) {
  const [message, setMessage] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    if (!isOpen) {
      // reset state when modal closed
      setMessage('');
      setRating(0);
      setHoverRating(0);
      setImageFile(null);
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl('');
      }
      setErrors({});
      setSuccess('');
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!isOpen) return null;

  const validate = () => {
    const next = {};
    if (!message.trim()) next.message = 'Le message est obligatoire.';
    if (!rating || rating < 1 || rating > 5) next.rating = 'La note est obligatoire.';
    if (imageFile) {
      const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowed.includes(imageFile.type)) next.image = 'Format d\'image invalide. JPG, PNG, WEBP seulement.';
      if (imageFile.size > MAX_IMAGE_SIZE) next.image = 'L\'image ne doit pas dépasser 5 MB.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > MAX_IMAGE_SIZE) {
      setErrors((s) => ({ ...s, image: 'L\'image ne doit pas dépasser 5 MB.' }));
      return;
    }
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowed.includes(f.type)) {
      setErrors((s) => ({ ...s, image: 'Format d\'image invalide. JPG, PNG, WEBP seulement.' }));
      return;
    }
    setImageFile(f);
    const url = URL.createObjectURL(f);
    setPreviewUrl(url);
    setErrors((s) => ({ ...s, image: undefined }));
  };

  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl('');
    }
    setImageFile(null);
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setSuccess('');
    setServerError('');
    if (!validate()) return;

    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append('message', message.trim());
      formData.append('rating', String(rating));
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const result = await createTemoignage(formData);
      setSuccess("Votre témoignage a été envoyé avec succès. En attente de validation.");

      // allow parent to react if provided
      if (onSubmit) onSubmit(result);

      // close modal shortly after success
      setTimeout(() => {
        setIsSubmitting(false);
        onClose();
      }, 1200);
    } catch (err) {
      setIsSubmitting(false);
      const status = err?.status || err?.response?.status;
      let msg = err?.message || 'Une erreur est survenue.';

      if (status === 401) {
        msg = 'Votre session a expiré. Veuillez vous reconnecter.';
      } else if (status === 400) {
        msg = err?.response?.data?.message || msg;
      } else if (status >= 500) {
        msg = 'Une erreur serveur est survenue. Veuillez réessayer.';
      } else if (!status) {
        msg = 'Impossible de contacter le serveur. Vérifiez votre connexion.';
      }

      setServerError(msg);
      // also set a top-level error for accessibility
      setErrors((s) => ({ ...s, form: msg }));
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[1.5rem] border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-400">Témoignage</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Ajouter un témoignage</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Votre témoignage</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Partagez votre expérience avec le CMRPI..."
              maxLength={1200}
              rows={5}
              className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700"
            />
            <div className="mt-2 flex items-center justify-between">
              {errors.message ? <p className="text-sm text-rose-600">{errors.message}</p> : <div />}
              <p className="text-xs text-slate-500">{message.length}/1200</p>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Votre note</label>
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center gap-1">
                {[1,2,3,4,5].map((i) => (
                  // eslint-disable-next-line react/no-array-index-key
                  <button
                    key={i}
                    type="button"
                    onClick={() => setRating(i)}
                    onMouseEnter={() => setHoverRating(i)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1"
                    aria-label={`Donner ${i} étoiles`}
                  >
                    <Star size={22} className={`${(hoverRating || rating) >= i ? 'text-yellow-400' : 'text-slate-300'}`} />
                  </button>
                ))}
              </div>
              <div className="text-sm text-slate-600">{rating ? `${rating}/5` : '—'}</div>
            </div>
            {errors.rating && <p className="mt-2 text-sm text-rose-600">{errors.rating}</p>}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Votre photo</label>
            <div className="flex items-center gap-3">
              <label className="cursor-pointer inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100">
                <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={handleFileChange} className="hidden" />
                <ImagePlus size={16} />
                Choisir une image
              </label>
              {imageFile && <div className="text-sm text-slate-600">{imageFile.name}</div>}
            </div>
            {previewUrl && (
              <div className="mt-3">
                <div className="rounded-[12px] overflow-hidden border border-slate-200">
                  <img src={previewUrl} alt="aperçu" className="w-full object-cover" />
                </div>
                <div className="mt-2">
                  <button type="button" onClick={handleRemoveImage} className="inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
                    <Trash2 size={16} />
                    Supprimer
                  </button>
                </div>
              </div>
            )}
            {errors.image && <p className="mt-2 text-sm text-rose-600">{errors.image}</p>}
          </div>

          {serverError && (
            <div className="rounded-lg bg-rose-50 border border-rose-100 p-3 text-sm text-rose-700">{serverError}</div>
          )}

          <div className="flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="inline-flex items-center gap-2 rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 disabled:opacity-50">Annuler</button>
            <button type="submit" disabled={isSubmitting} className="inline-flex items-center gap-2 rounded-3xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50">
              {isSubmitting ? 'Envoi en cours...' : 'Envoyer'}
            </button>
          </div>

          {success && <div className="rounded-lg bg-emerald-50 border border-emerald-100 p-3 text-sm text-emerald-700">{success}</div>}
        </form>
      </div>
    </div>
  );
}
