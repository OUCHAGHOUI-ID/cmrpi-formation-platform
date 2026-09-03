import { useEffect, useState } from 'react';
import { Globe2, Landmark, Loader2, Save, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import parametreService from '../../services/parametre.service';

const emptyForm = {
  nom_organisation: '',
  site_web: '',
  email_contact: '',
  telephone: '',
  adresse: '',
  facebook: '',
  linkedin: '',
  twitter: '',
  youtube: '',
  bank_name: '',
  bank_account_holder: '',
  rib: '',
  iban: '',
  bic_swift: '',
};

const urlFields = ['site_web', 'facebook', 'linkedin', 'twitter', 'youtube'];

const normalizeIban = (value = '') => String(value).replace(/\s+/g, '').toUpperCase();

const getParametre = (data) => (Array.isArray(data) ? data[0] : data);

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || 'Une erreur est survenue.';

function validateForm(form) {
  const errors = {};

  if (!form.nom_organisation.trim()) {
    errors.nom_organisation = "Le nom de l'organisation est obligatoire.";
  }

  if (form.email_contact && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email_contact)) {
    errors.email_contact = 'Veuillez saisir une adresse email valide.';
  }

  urlFields.forEach((field) => {
    if (!form[field]) return;
    try {
      const url = new URL(form[field]);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
    } catch {
      errors[field] = 'Veuillez saisir une URL valide (http:// ou https://).';
    }
  });

  if (form.telephone && !/^[+\d][\d\s().-]{5,49}$/.test(form.telephone)) {
    errors.telephone = 'Veuillez saisir un numéro de téléphone valide.';
  }

  if (form.bank_name && form.bank_name.trim().length > 255) {
    errors.bank_name = 'Le nom de la banque ne doit pas dépasser 255 caractères.';
  }

  if (form.bank_account_holder && form.bank_account_holder.trim().length > 255) {
    errors.bank_account_holder = 'Le titulaire du compte ne doit pas dépasser 255 caractères.';
  }

  if (form.rib && !/^[A-Za-z0-9\s-]{5,50}$/.test(form.rib.trim())) {
    errors.rib = 'Veuillez saisir un RIB valide.';
  }

  if (form.iban) {
    const normalizedIban = normalizeIban(form.iban);
    if (!/^[A-Z]{2}[A-Z0-9]{26,34}$/.test(normalizedIban) || !normalizedIban.startsWith('MA')) {
      errors.iban = 'L’IBAN renseigné est invalide. Vérifiez le pays, la longueur et les chiffres de contrôle.';
    }
  }

  if (form.bic_swift) {
    const normalizedBic = form.bic_swift.replace(/\s+/g, '').toUpperCase();
    if (!/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(normalizedBic)) {
      errors.bic_swift = 'Veuillez saisir un code BIC / SWIFT valide.';
    }
  }

  return errors;
}

function toFormData(parametre) {
  return Object.keys(emptyForm).reduce((form, field) => {
    form[field] = parametre?.[field] || '';
    return form;
  }, { ...emptyForm });
}

function Field({ label, name, value, onChange, error, type = 'text', placeholder }) {
  const inputId = `parametre-${name}`;
  return (
    <div className="space-y-2">
      <label htmlFor={inputId} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={inputId}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${inputId}-error` : undefined}
        className={`w-full rounded-2xl border bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:bg-white focus:ring-2 ${error ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100' : 'border-slate-200 focus:border-blue-700 focus:ring-blue-100'}`}
      />
      {error && <p id={`${inputId}-error`} className="text-sm text-rose-600">{error}</p>}
    </div>
  );
}

export default function ParametresPage() {
  const [form, setForm] = useState(emptyForm);
  const [savedForm, setSavedForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);

  const loadParametres = async () => {
    setIsInitialLoading(true);
    setLoadError(false);
    try {
      const data = getParametre(await parametreService.getParametres());
      const nextForm = toFormData(data);
      setForm(nextForm);
      setSavedForm(nextForm);
    } catch (error) {
      setLoadError(true);
      console.error('Erreur lors du chargement des paramètres :', error);
    } finally {
      setIsInitialLoading(false);
    }
  };

  useEffect(() => {
    loadParametres();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateForm(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSaving(true);
    try {
      const payload = {
        ...form,
        iban: normalizeIban(form.iban),
      };

      const updated = await parametreService.updateParametre(1, payload);
      const nextForm = toFormData(updated);
      setForm(nextForm);
      setSavedForm(nextForm);
      toast.success('Les paramètres ont été enregistrés avec succès.');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setForm(savedForm);
    setErrors({});
  };

  if (isInitialLoading) {
    return (
      <div className="space-y-6" aria-live="polite">
        <div className="h-28 animate-pulse rounded-[2rem] border border-slate-200/80 bg-white shadow-sm" />
        <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="h-[440px] animate-pulse rounded-[2rem] border border-slate-200/80 bg-white shadow-sm" />
          <div className="h-[440px] animate-pulse rounded-[2rem] border border-slate-200/80 bg-white shadow-sm" />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-[360px] items-center justify-center rounded-[2rem] border border-slate-200/80 bg-white p-8 text-center shadow-sm">
        <div>
          <h1 className="text-xl font-semibold text-slate-950">Impossible de charger les paramètres.</h1>
          <button type="button" onClick={loadParametres} className="mt-5 rounded-2xl bg-[#1E3A8A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-900">
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-orange-500">Configuration globale</p>
        <h1 className="mt-3 text-4xl font-semibold text-slate-950">Paramètres</h1>
        <p className="mt-3 text-sm leading-7 text-slate-500">Gérez les informations générales de votre organisation et vos réseaux sociaux.</p>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Section 1</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">Informations de l'organisation</h2>
            </div>
            <ShieldCheck className="h-8 w-8 text-orange-500" />
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <Field label="Nom de l'organisation" name="nom_organisation" value={form.nom_organisation} onChange={handleChange} error={errors.nom_organisation} />
            <Field label="Site web" name="site_web" value={form.site_web} onChange={handleChange} error={errors.site_web} placeholder="https://" />
            <Field label="Email de contact" name="email_contact" value={form.email_contact} onChange={handleChange} error={errors.email_contact} type="email" />
            <Field label="Téléphone" name="telephone" value={form.telephone} onChange={handleChange} error={errors.telephone} type="tel" />
            <div className="space-y-2 lg:col-span-2">
              <label htmlFor="parametre-adresse" className="text-sm font-medium text-slate-700">Adresse</label>
              <textarea id="parametre-adresse" name="adresse" value={form.adresse} onChange={handleChange} rows={4} className="w-full resize-y rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-950 outline-none transition focus:border-blue-700 focus:bg-white focus:ring-2 focus:ring-blue-100" />
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Section 2</p>
              <h2 className="mt-2 text-xl font-semibold text-slate-950">Réseaux sociaux</h2>
            </div>
            <Globe2 className="h-8 w-8 text-blue-700" />
          </div>
          <div className="grid gap-5">
            <Field label="Facebook" name="facebook" value={form.facebook} onChange={handleChange} error={errors.facebook} placeholder="https://facebook.com/..." />
            <Field label="LinkedIn" name="linkedin" value={form.linkedin} onChange={handleChange} error={errors.linkedin} placeholder="https://linkedin.com/..." />
            <Field label="Twitter / X" name="twitter" value={form.twitter} onChange={handleChange} error={errors.twitter} placeholder="https://x.com/..." />
            <Field label="YouTube" name="youtube" value={form.youtube} onChange={handleChange} error={errors.youtube} placeholder="https://youtube.com/..." />
          </div>
        </section>
      </div>

      <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Section 3</p>
            <h2 className="mt-2 text-xl font-semibold text-slate-950">Informations bancaires</h2>
          </div>
          <Landmark className="h-8 w-8 text-emerald-600" />
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <Field label="Banque" name="bank_name" value={form.bank_name} onChange={handleChange} error={errors.bank_name} />
          <Field label="Titulaire du compte" name="bank_account_holder" value={form.bank_account_holder} onChange={handleChange} error={errors.bank_account_holder} />
          <Field label="RIB" name="rib" value={form.rib} onChange={handleChange} error={errors.rib} />
          <Field label="IBAN" name="iban" value={form.iban} onChange={handleChange} error={errors.iban} />
          <div className="space-y-2 lg:col-span-2">
            <Field label="BIC / SWIFT" name="bic_swift" value={form.bic_swift} onChange={handleChange} error={errors.bic_swift} />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-end">
        <button type="button" onClick={handleCancel} disabled={isSaving} className="rounded-2xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60">
          Annuler
        </button>
        <button type="submit" disabled={isSaving} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#1E3A8A] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/10 transition hover:bg-blue-900 disabled:cursor-not-allowed disabled:opacity-70">
          {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
          {isSaving ? 'Enregistrement...' : 'Enregistrer les modifications'}
        </button>
      </section>
    </form>
  );
}