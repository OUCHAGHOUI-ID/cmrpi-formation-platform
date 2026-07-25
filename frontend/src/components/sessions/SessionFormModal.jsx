import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { X, Loader2 } from 'lucide-react';

const sessionSchema = z
  .object({
    formation_id: z.string().nonempty('La formation est requise.'),
    session_name: z.string().trim().min(1, 'Le lieu est requis.'),
    start_date: z.string().min(1, 'La date de début est requise.'),
    end_date: z.string().min(1, 'La date de fin est requise.'),
    max_places: z
      .number({ invalid_type_error: 'La capacité est requise.' })
      .int('La capacité doit être un entier.')
      .positive('La capacité doit être supérieure à 0.'),
    status: z.enum(['Ouverte', 'En cours', 'Terminée', 'Annulée'], {
      errorMap: () => ({ message: 'Le statut est requis.' }),
    }),
    available_places: z.number().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.start_date && data.end_date) {
      const start = new Date(data.start_date);
      const end = new Date(data.end_date);
      if (end < start) {
        ctx.addIssue({
          path: ['end_date'],
          code: z.ZodIssueCode.custom,
          message: 'La date de fin doit être postérieure à la date de début.',
        });
      }
    }
  });

const formatInputDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().substring(0, 10);
};

export default function SessionFormModal({ isOpen, onClose, onSubmit, session, formations, isLoading }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(sessionSchema),
    defaultValues: {
      formation_id: '',
      session_name: '',
      start_date: '',
      end_date: '',
      max_places: 1,
      status: 'Ouverte',
      available_places: undefined,
    },
  });

  const watchedMaxPlaces = watch('max_places');

  useEffect(() => {
    if (!isOpen) {
      reset({
        formation_id: '',
        session_name: '',
        start_date: '',
        end_date: '',
        max_places: 1,
        status: 'Ouverte',
        available_places: undefined,
      });
      return;
    }

    if (session) {
      reset({
        formation_id: String(session.formation_id || ''),
        session_name: session.session_name || '',
        start_date: formatInputDate(session.start_date),
        end_date: formatInputDate(session.end_date),
        max_places: session.max_places ?? 1,
        status: session.status || 'Ouverte',
        available_places: session.available_places ?? session.max_places ?? 1,
      });
    }
  }, [isOpen, reset, session]);

  const submitHandler = (values) => {
    onSubmit(values);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-700">
              {session ? 'Modifier la session' : 'Nouvelle session'}
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              {session ? 'Mettre à jour la session' : 'Créer une nouvelle session'}
            </h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit(submitHandler)} className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Formation</label>
              <select {...register('formation_id')} className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700">
                <option value="">Sélectionner une formation</option>
                {formations.map((formation) => (
                  <option key={formation.id || formation.formation_id} value={formation.id || formation.formation_id}>
                    {formation.title || formation.name}
                  </option>
                ))}
              </select>
              {errors.formation_id && <p className="mt-2 text-sm text-rose-600">{errors.formation_id.message}</p>}
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Lieu</label>
              <input
                type="text"
                {...register('session_name')}
                className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700"
              />
              {errors.session_name && <p className="mt-2 text-sm text-rose-600">{errors.session_name.message}</p>}
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Date de début</label>
              <input
                type="date"
                {...register('start_date')}
                className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700"
              />
              {errors.start_date && <p className="mt-2 text-sm text-rose-600">{errors.start_date.message}</p>}
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Date de fin</label>
              <input
                type="date"
                {...register('end_date')}
                className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700"
              />
              {errors.end_date && <p className="mt-2 text-sm text-rose-600">{errors.end_date.message}</p>}
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Capacité</label>
              <input
                type="number"
                min="1"
                {...register('max_places', { valueAsNumber: true })}
                className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700"
              />
              {errors.max_places && <p className="mt-2 text-sm text-rose-600">{errors.max_places.message}</p>}
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">Statut</label>
              <select
                {...register('status')}
                className="w-full rounded-[1.25rem] border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-700"
              >
                <option value="Ouverte">Ouverte</option>
                <option value="En cours">En cours</option>
                <option value="Terminée">Terminée</option>
                <option value="Annulée">Annulée</option>
              </select>
              {errors.status && <p className="mt-2 text-sm text-rose-600">{errors.status.message}</p>}
            </div>
          </div>

          <input type="hidden" value={watchedMaxPlaces} {...register('available_places', { valueAsNumber: true })} />

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[1.25rem] border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center rounded-[1.25rem] bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-70"
            >
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {session ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
