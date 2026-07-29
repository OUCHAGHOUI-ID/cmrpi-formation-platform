import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ImagePlus, Loader2, Trash2, X } from 'lucide-react';
import { levelOptions } from '../../types/formation';

const validateForm = (values) => {
  const errors = {};

  if (!values.title?.trim()) {
    errors.title = 'Le nom est requis.';
  }
  if (!values.description?.trim()) {
    errors.description = 'La description est requise.';
  }
  if (!values.category_id) {
    errors.category_id = 'La catégorie est requise.';
  }
  if (Number(values.price) < 0) {
    errors.price = 'Le prix doit être positif.';
  }
  if (!values.level?.trim()) {
    errors.level = 'Le niveau est requis.';
  }
  if (!values.duration?.trim()) {
    errors.duration = 'La durée est requise.';
  }
  if (!values.status?.trim()) {
    errors.status = 'Le statut est requis.';
  }

  return errors;
};

export default function FormationFormModal({ isOpen, onClose, onSubmit, formation, categories, isLoading }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  const { register, handleSubmit, reset, formState: { errors }, setValue } = useForm({
    defaultValues: {
      title: '',
      description: '',
      category_id: '',
      price: 0,
      level: 'Débutant',
      duration: '',
      status: 'Disponible',
    },
  });

  // watch image is not needed directly here; remove to avoid unused variable

  useEffect(() => {
    if (!isOpen) {
      reset({
        title: '',
        description: '',
        category_id: '',
        price: 0,
        level: 'Débutant',
        duration: '',
        status: 'Disponible',
      });
      setSelectedImage(null);
      setPreviewUrl('');
      return;
    }

    if (formation) {
      reset({
        title: formation.title || '',
        description: formation.description || '',
        category_id: formation.category_id ? String(formation.category_id) : '',
        price: formation.price || 0,
        level: formation.level || 'Débutant',
        duration: formation.duration || '',
        status: formation.status || 'Disponible',
      });
      setPreviewUrl(formation.image || '');
      setSelectedImage(null);
    } else {
      reset({
        title: '',
        description: '',
        category_id: '',
        price: 0,
        level: 'Débutant',
        duration: '',
        status: 'Disponible',
      });
      setPreviewUrl('');
      setSelectedImage(null);
    }
  }, [formation, isOpen, reset]);

  const imageFileName = useMemo(() => {
    if (selectedImage?.name) return selectedImage.name;
    if (previewUrl) return previewUrl.split('/').pop();
    return '';
  }, [previewUrl, selectedImage]);

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const isAllowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(file.type);
    if (!isAllowed) {
      alert('Formats autorisés : JPG, JPEG, PNG, WEBP');
      return;
    }
    setSelectedImage(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setPreviewUrl('');
    setValue('image', null);
  };

  const submitHandler = (values) => {
    const validationErrors = validateForm(values);
    if (Object.keys(validationErrors).length) {
      Object.entries(validationErrors).forEach(([field, _message]) => {
        setValue(field, values[field], { shouldDirty: true, shouldValidate: true });
      });
      return;
    }

    onSubmit({
      ...values,
      imageFile: selectedImage,
      existingImage: formation?.image || '',
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-700">{formation ? 'Modifier la formation' : 'Nouvelle formation'}</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">{formation ? 'Mettre à jour la formation' : 'Créer une nouvelle formation'}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(submitHandler)} className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Nom de la formation</label>
                <input {...register('title')} className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700" />
                {errors.title && <p className="mt-2 text-sm text-rose-600">{errors.title.message}</p>}
              </div>
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Description</label>
                <textarea {...register('description')} rows={5} className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700" />
                {errors.description && <p className="mt-2 text-sm text-rose-600">{errors.description.message}</p>}
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Catégorie</label>
                  <select {...register('category_id')} className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700">
                    <option value="">Sélectionner une catégorie</option>
                    {categories.map((category) => (
                      <option key={category.category_id || category.id} value={category.category_id || category.id}>
                        {category.category_name || category.name}
                      </option>
                    ))}
                  </select>
                  {errors.category_id && <p className="mt-2 text-sm text-rose-600">{errors.category_id.message}</p>}
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Prix</label>
                  <input type="number" min="0" {...register('price', { valueAsNumber: true })} className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700" />
                  {errors.price && <p className="mt-2 text-sm text-rose-600">{errors.price.message}</p>}
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Niveau</label>
                  <select {...register('level')} className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700">
                    {levelOptions.map((level) => (
                      <option key={level} value={level}>{level}</option>
                    ))}
                  </select>
                  {errors.level && <p className="mt-2 text-sm text-rose-600">{errors.level.message}</p>}
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Durée</label>
                  <input {...register('duration')} className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700" />
                  {errors.duration && <p className="mt-2 text-sm text-rose-600">{errors.duration.message}</p>}
                </div>
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Statut</label>
                  <select {...register('status')} className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700">
                    <option value="Disponible">Actif</option>
                    <option value="Complète">Inactif</option>
                    <option value="Annulée">Inactif</option>
                  </select>
                  {errors.status && <p className="mt-2 text-sm text-rose-600">{errors.status.message}</p>}
                </div>
              </div>
            </div>

            <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-700">Image de la formation</p>
                <label className="cursor-pointer rounded-2xl bg-blue-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-800">
                  <input type="file" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={handleImageSelect} className="hidden" />
                  Remplacer
                </label>
              </div>

              <div className="mt-4 rounded-[1.5rem] border border-dashed border-slate-300 bg-white p-3">
                {previewUrl ? (
                  <div className="space-y-3">
                    <img src={previewUrl} alt="Aperçu" className="h-48 w-full rounded-[1.25rem] object-cover" />
                    <div className="rounded-[1rem] bg-slate-50 p-3 text-sm text-slate-600">
                      <p className="font-semibold text-slate-900">{imageFileName || 'Image sélectionnée'}</p>
                      <p className="mt-1">Format accepté : JPG, JPEG, PNG, WEBP</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex h-48 flex-col items-center justify-center gap-3 rounded-[1.25rem] border border-dashed border-slate-300 bg-slate-50 text-center text-slate-500">
                    <ImagePlus size={30} />
                    <p className="text-sm font-medium">Téléchargez une image</p>
                    <p className="text-xs">JPG, JPEG, PNG, WEBP</p>
                  </div>
                )}
              </div>

              {previewUrl && (
                <button type="button" onClick={handleRemoveImage} className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
                  <Trash2 size={16} />
                  Supprimer
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-[1.25rem] border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">
              Annuler
            </button>
            <button type="submit" disabled={isLoading} className="inline-flex items-center justify-center rounded-[1.25rem] bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-70">
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {formation ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
