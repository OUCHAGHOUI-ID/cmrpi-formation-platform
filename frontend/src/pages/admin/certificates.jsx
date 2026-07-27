import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, FileDown, Edit3, Loader2, Plus, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminHeader from './components/AdminHeader';
import useCertificates from '../../hooks/useCertificates';
import registrationService from '../../services/registration.service';
import formationService from '../../services/formation.service';

const createSchema = z.object({
  learner: z.string().min(1, 'Veuillez sélectionner un apprenant.'),
  registration_id: z.string().min(1, 'Veuillez sélectionner une formation.'),
  issue_date: z.string().min(1, 'Veuillez sélectionner une date d’émission.'),
});

const editSchema = z.object({
  certificate_number: z.string().min(1, 'Le numéro est requis.'),
  issue_date: z.string().min(1, 'La date est requise.'),
  pdf_url: z.string().optional(),
});

function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function getLearnerName(registration) {
  const firstName = registration?.user?.first_name || registration?.learner?.first_name || registration?.first_name || '';
  const lastName = registration?.user?.last_name || registration?.learner?.last_name || registration?.last_name || '';
  return [firstName, lastName].filter(Boolean).join(' ').trim();
}

function getLearnerEmail(registration) {
  return registration?.user?.email || registration?.learner?.email || registration?.email || '';
}

function getFormationName(registration) {
  return registration?.session?.formation?.title || registration?.formation?.title || registration?.formation?.name || registration?.formation_name || registration?.formation_title || '-';
}

function getSessionName(registration) {
  return registration?.session?.session_name || registration?.session_name || registration?.session?.name || registration?.session?.title || '-';
}

function getLearnerKey(registration) {
  const user = registration?.user || registration?.learner || registration?.apprenant || {};
  return (
    user?.user_id ||
    user?.id ||
    registration?.user_id ||
    registration?.learner_id ||
    registration?.apprenant_id ||
    user?.email ||
    `${user?.first_name || ''} ${user?.last_name || ''}`.trim() ||
    registration?.registration_id ||
    ''
  );
}

function getRegistrationIdentity(registration) {
  return registration?.registration_id || registration?.id || registration?._id || null;
}

function getFormationIdFromRegistration(registration) {
  return registration?.session?.formation_id || registration?.session?.formation?.formation_id || registration?.session?.formation?.id || registration?.formation_id || registration?.formation?.formation_id || registration?.formation?.id || null;
}

function getStatusBadge() {
  return { label: 'Émis', className: 'bg-emerald-100 text-emerald-700' };
}

function ViewCertificateModal({ isOpen, certificate, onClose }) {
  if (!isOpen || !certificate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-xl rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Détails du certificat</p>
          <h2 className="text-2xl font-semibold text-slate-950">{certificate.certificateNumber}</h2>
        </div>

        <div className="mt-6 grid gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-700 sm:grid-cols-2">
          <div><p className="font-semibold text-slate-900">Numéro du certificat</p><p>{certificate.certificateNumber}</p></div>
          <div><p className="font-semibold text-slate-900">Nom de l’apprenant</p><p>{certificate.learner}</p></div>
          <div><p className="font-semibold text-slate-900">Email</p><p>{certificate.email}</p></div>
          <div><p className="font-semibold text-slate-900">Formation</p><p>{certificate.formation}</p></div>
          <div><p className="font-semibold text-slate-900">Session</p><p>{certificate.session}</p></div>
          <div><p className="font-semibold text-slate-900">Date d’émission</p><p>{formatDate(certificate.issueDate)}</p></div>
          <div className="sm:col-span-2"><p className="font-semibold text-slate-900">Lien PDF</p><p className="break-all">{certificate.pdfUrl || '-'}</p></div>
        </div>

        <div className="mt-6 flex justify-end">
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Fermer</button>
        </div>
      </div>
    </div>
  );
}

function EditCertificateModal({ isOpen, certificate, onClose, onSubmit, isSaving }) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(editSchema),
    defaultValues: {
      certificate_number: certificate?.certificateNumber || '',
      issue_date: certificate?.issueDate ? new Date(certificate.issueDate).toISOString().slice(0, 10) : '',
      pdf_url: certificate?.pdfUrl || '',
    },
  });

  useEffect(() => {
    if (certificate) {
      reset({
        certificate_number: certificate.certificateNumber || '',
        issue_date: certificate.issueDate ? new Date(certificate.issueDate).toISOString().slice(0, 10) : '',
        pdf_url: certificate.pdfUrl || '',
      });
    }
  }, [certificate, reset]);

  if (!isOpen || !certificate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-lg rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Modifier le certificat</p>
          <h2 className="text-2xl font-semibold text-slate-950">{certificate.certificateNumber}</h2>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <div>
            <label htmlFor="certificate_number" className="mb-2 block text-sm font-semibold text-slate-700">Numéro</label>
            <input id="certificate_number" {...register('certificate_number')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
            {errors.certificate_number ? <p className="mt-2 text-sm text-rose-600">{errors.certificate_number.message}</p> : null}
          </div>

          <div>
            <label htmlFor="issue_date" className="mb-2 block text-sm font-semibold text-slate-700">Date d’émission</label>
            <input id="issue_date" type="date" {...register('issue_date')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
            {errors.issue_date ? <p className="mt-2 text-sm text-rose-600">{errors.issue_date.message}</p> : null}
          </div>

          <div>
            <label htmlFor="pdf_url" className="mb-2 block text-sm font-semibold text-slate-700">Lien PDF</label>
            <input id="pdf_url" {...register('pdf_url')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
          </div>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Annuler</button>
            <button type="submit" disabled={isSaving} className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CreateCertificateModal({ isOpen, onClose, onSubmit, isSaving, options, isFormationsLoading }) {
  const today = new Date().toISOString().slice(0, 10);
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm({
    resolver: zodResolver(createSchema),
    defaultValues: {
      learner: '',
      registration_id: '',
      issue_date: today,
    },
  });

  const selectedLearner = watch('learner');

  const learnerOptions = useMemo(() => {
    return (options || []).map((option) => ({
      value: option.value,
      label: option.label,
    }));
  }, [options]);

  const formationOptions = useMemo(() => {
    return (options || []).map((option) => ({
      value: option.registrationId,
      label: option.formationLabel,
    }));
  }, [options]);

  useEffect(() => {
    if (!isOpen) {
      reset({ learner: '', registration_id: '', issue_date: today });
      return;
    }

    reset({ learner: '', registration_id: '', issue_date: today });
  }, [isOpen, reset, today]);

  useEffect(() => {
    if (!selectedLearner) {
      setValue('registration_id', '');
    }
  }, [selectedLearner, setValue]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-150 rounded-[20px] border border-slate-200 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.12)]">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Créer un certificat</p>
            <h2 className="text-2xl font-semibold text-slate-950">Créer un certificat</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-full border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-100">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5">
          <div>
            <label htmlFor="learner" className="mb-2 block text-sm font-semibold text-slate-700">Apprenant *</label>
            <select id="learner" {...register('learner')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100">
              <option value="">Sélectionner un apprenant</option>
              {learnerOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            {errors.learner ? <p className="mt-2 text-sm text-rose-600">{errors.learner.message}</p> : null}
          </div>

          <div>
            <label htmlFor="registration_id" className="mb-2 block text-sm font-semibold text-slate-700">Formation *</label>
            <select id="registration_id" {...register('registration_id')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100">
              <option value="">{isFormationsLoading ? 'Chargement des formations...' : 'Sélectionner une formation'}</option>
              {formationOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
            {errors.registration_id ? <p className="mt-2 text-sm text-rose-600">{errors.registration_id.message}</p> : null}
          </div>

          <div>
            <label htmlFor="issue_date" className="mb-2 block text-sm font-semibold text-slate-700">Date d’émission *</label>
            <input id="issue_date" type="date" {...register('issue_date')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100" />
            {errors.issue_date ? <p className="mt-2 text-sm text-rose-600">{errors.issue_date.message}</p> : null}
          </div>

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">Annuler</button>
            <button type="submit" disabled={isSaving} className="inline-flex items-center justify-center rounded-2xl bg-blue-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-950 disabled:opacity-70">
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Créer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteCertificateDialog({ isOpen, certificate, onClose, onConfirm, isDeleting }) {
  if (!isOpen || !certificate) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-md rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-600">Suppression</p>
          <h2 className="text-2xl font-semibold text-slate-950">Supprimer ce certificat ?</h2>
          <p className="text-sm leading-6 text-slate-600">Êtes-vous sûr de vouloir supprimer ce certificat ?</p>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Annuler</button>
          <button type="button" onClick={onConfirm} disabled={isDeleting} className="inline-flex items-center justify-center rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white">
            {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null} Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CertificatesPage() {
  const { loading, error, certificates, createCertificate, updateCertificate, deleteCertificate, refresh } = useCertificates();
  const [eligibleOptions, setEligibleOptions] = useState([]);
  const [isFormationsLoading, setIsFormationsLoading] = useState(false);
  const [registrationData, setRegistrationData] = useState([]);
  const [sessionData, setSessionData] = useState([]);
  const [paymentData, setPaymentData] = useState([]);
  const [formationData, setFormationData] = useState([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchEligibleOptions = async () => {
      setIsFormationsLoading(true);
      try {
        const [paymentsData, registrationsData, sessionsData, formationsData] = await Promise.all([
          import('../../services/payment.service').then((module) => module.default.getAdminPayments()),
          registrationService.getAdminRegistrations(),
          import('../../services/session.service').then((module) => module.default.getSessions()),
          formationService.getFormations(),
        ]);

        const validatedPayments = Array.isArray(paymentsData)
          ? paymentsData.filter((payment) => String(payment?.status || '').trim().toLowerCase() === 'validé')
          : [];

        const registrations = Array.isArray(registrationsData) ? registrationsData : [];
        const sessions = Array.isArray(sessionsData) ? sessionsData : [];
        const formations = Array.isArray(formationsData) ? formationsData : [];
        const options = [];

        setRegistrationData(registrations);
        setSessionData(sessions);
        setPaymentData(validatedPayments);
        setFormationData(formations);

        validatedPayments.forEach((payment) => {
          const registration = registrations.find((item) => getRegistrationIdentity(item) === (payment.registration_id || payment.registration?.registration_id || payment.registration_id));
          if (!registration) return;

          const learnerName = [registration?.user?.first_name || registration?.first_name || '', registration?.user?.last_name || registration?.last_name || ''].filter(Boolean).join(' ').trim();
          const matchingSession = sessions.find((session) => String(session?.session_id || session?.id || session?._id) === String(registration?.session_id || registration?.session?.session_id || registration?.session?.id || ''));
          const formationTitle = matchingSession?.formation?.title || matchingSession?.formation_title || matchingSession?.formation?.name || formations.find((formation) => String(formation?.formation_id || formation?.id || formation?._id) === String(matchingSession?.formation_id || matchingSession?.formation?.formation_id || matchingSession?.formation?.id || ''))?.title || registration?.session?.formation?.title || registration?.formation?.title || registration?.formation_name || registration?.formation_title || '-';
          const sessionName = matchingSession?.session_name || registration?.session?.session_name || registration?.session_name || registration?.session?.name || registration?.session?.title || '-';
          const learnerKey = getLearnerKey(registration);

          if (!learnerKey) return;

          options.push({
            value: learnerKey,
            label: `${learnerName || registration?.user?.email || 'Apprenant'}` + ` — ${formationTitle}` + ` — ${sessionName}`,
            registrationId: getRegistrationIdentity(registration),
            formationLabel: `${formationTitle} — ${sessionName}`,
          });
        });

        setEligibleOptions(options);
      } catch (err) {
        const message = err?.response?.data?.message || err?.message || 'Impossible de charger les données d’éligibilité.';
        toast.error(message);
      } finally {
        setIsFormationsLoading(false);
      }
    };

    fetchEligibleOptions();
  }, []);

  const openCreate = () => setIsCreateOpen(true);
  const closeCreate = () => setIsCreateOpen(false);
  const openView = (certificate) => {
    setSelectedCertificate(certificate);
    setIsViewOpen(true);
  };
  const closeView = () => {
    setIsViewOpen(false);
    setSelectedCertificate(null);
  };
  const openEdit = (certificate) => {
    setSelectedCertificate(certificate);
    setIsEditOpen(true);
  };
  const closeEdit = () => {
    setIsEditOpen(false);
    setSelectedCertificate(null);
  };
  const openDelete = (certificate) => {
    setSelectedCertificate(certificate);
    setIsDeleteOpen(true);
  };
  const closeDelete = () => {
    setIsDeleteOpen(false);
    setSelectedCertificate(null);
  };

  const handleCreateSubmit = async (values) => {
    setIsSubmitting(true);
    try {
      const selectedUser = registrationData.find((registration) => getLearnerKey(registration) === values.learner);
      const selectedFormation = formationData.find((formation) => String(formation?.formation_id || formation?.id || formation?._id) === String(values.registration_id));

      console.log('selectedUser', selectedUser);
      console.log('selectedFormation', selectedFormation);
      console.log('registrations', registrationData);
      console.log('sessions', sessionData);
      console.log('payments', paymentData);

      const matchingRegistration = registrationData.find((registration) => {
        const registrationUserId = registration?.user_id || registration?.user?.user_id || registration?.user?.id || null;
        const registrationSessionId = registration?.session_id || registration?.session?.session_id || registration?.session?.id || null;
        const registrationFormationId = sessionData.find((session) => String(session?.session_id || session?.id || session?._id) === String(registrationSessionId))?.formation_id || sessionData.find((session) => String(session?.session_id || session?.id || session?._id) === String(registrationSessionId))?.formation?.formation_id || null;
        const validPayment = paymentData.some((payment) => String(payment?.registration_id || payment?.registration?.registration_id) === String(getRegistrationIdentity(registration)) && String(payment?.status || '').trim().toLowerCase() === 'validé');

        return String(registrationUserId) === String(selectedUser?.user_id || selectedUser?.user?.user_id || selectedUser?.user?.id || '') && String(registrationFormationId) === String(selectedFormation?.formation_id || selectedFormation?.id || selectedFormation?._id || '') && validPayment;
      });

      console.log('registration trouvée', matchingRegistration);

      if (!matchingRegistration) {
        toast.error("Cet apprenant n'est pas inscrit à cette formation ou son paiement n'est pas validé.");
        return;
      }

      await createCertificate({
        registration_id: matchingRegistration.registration_id || matchingRegistration.id || matchingRegistration._id,
        issue_date: values.issue_date,
      });
      toast.success('Certificat créé avec succès.');
      setIsCreateOpen(false);
      await refresh();
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Erreur lors de la création.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (values) => {
    if (!selectedCertificate) return;
    setIsSubmitting(true);
    try {
      await updateCertificate(selectedCertificate.id, {
        certificate_number: values.certificate_number,
        issue_date: values.issue_date,
        pdf_url: values.pdf_url || null,
      });
      toast.success('Certificat mis à jour avec succès.');
      setIsEditOpen(false);
      setSelectedCertificate(null);
      await refresh();
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Erreur lors de la modification.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedCertificate) return;
    setIsSubmitting(true);
    try {
      await deleteCertificate(selectedCertificate.id);
      toast.success('Certificat supprimé avec succès.');
      setIsDeleteOpen(false);
      setSelectedCertificate(null);
      await refresh();
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Erreur lors de la suppression.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownload = (certificate) => {
    if (certificate.pdfUrl) {
      window.open(certificate.pdfUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    toast.error('PDF indisponible');
  };

  const badge = useMemo(() => getStatusBadge(), []);

  return (
    <div className="space-y-6">
      <AdminHeader />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold text-slate-950">Gestion des certificats</h1>
          <p className="text-sm text-slate-500">{certificates.length} certificat{certificates.length > 1 ? 's' : ''} émis</p>
        </div>

        <button type="button" onClick={openCreate} className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
          <Plus className="mr-2 h-4 w-4" /> Créer un certificat
        </button>
      </div>

      <div className="overflow-hidden rounded-4xl border border-slate-200 bg-white p-6 shadow-sm">
        {error ? <div className="mb-6 rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div> : null}

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex animate-pulse items-center gap-4 rounded-3xl bg-slate-100 px-4 py-5">
                <div className="h-10 w-10 rounded-full bg-slate-200" />
                <div className="grid flex-1 gap-3 md:grid-cols-6">
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : certificates.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-600">Aucun certificat disponible</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm text-slate-700">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                <tr>
                  <th className="px-4 py-3">Formation</th>
                  <th className="px-4 py-3">Numéro</th>
                  <th className="px-4 py-3">Date d’émission</th>
                  <th className="px-4 py-3">Statut</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {certificates.map((certificate) => (
                  <tr key={certificate.id} className="hover:bg-slate-50">
                    <td className="px-4 py-4">
                      <div className="font-semibold text-slate-900">{certificate.formation}</div>
                      <div className="mt-1 text-xs text-slate-500">{certificate.learner}</div>
                    </td>
                    <td className="px-4 py-4">{certificate.certificateNumber}</td>
                    <td className="px-4 py-4">{formatDate(certificate.issueDate)}</td>
                    <td className="px-4 py-4">
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${badge.className}`}>{badge.label}</span>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => openView(certificate)} className="inline-flex items-center rounded-full border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-100" title="Voir">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => handleDownload(certificate)} className="inline-flex items-center rounded-full border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-100" title="Télécharger PDF">
                          <FileDown className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => openEdit(certificate)} className="inline-flex items-center rounded-full border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-100" title="Modifier">
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => openDelete(certificate)} className="inline-flex items-center rounded-full border border-slate-200 bg-white p-2 text-rose-600 transition hover:bg-rose-50" title="Supprimer">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CreateCertificateModal isOpen={isCreateOpen} onClose={closeCreate} onSubmit={handleCreateSubmit} isSaving={isSubmitting} options={eligibleOptions} isFormationsLoading={isFormationsLoading} />
      <ViewCertificateModal isOpen={isViewOpen} certificate={selectedCertificate} onClose={closeView} />
      <EditCertificateModal isOpen={isEditOpen} certificate={selectedCertificate} onClose={closeEdit} onSubmit={handleEditSubmit} isSaving={isSubmitting} />
      <DeleteCertificateDialog isOpen={isDeleteOpen} certificate={selectedCertificate} onClose={closeDelete} onConfirm={handleDeleteConfirm} isDeleting={isSubmitting} />
    </div>
  );
}
