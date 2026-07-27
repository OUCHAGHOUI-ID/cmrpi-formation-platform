import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Edit3, FileDown, FileText, Loader2, Trash2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminHeader from './components/AdminHeader';
import useDocuments from '../../hooks/useDocuments';
import registrationService from '../../services/registration.service';

const uploadSchema = z.object({
  registration_id: z.string().min(1, 'Veuillez sélectionner une inscription.'),
  title: z.string().min(1, 'Le nom du document est requis.'),
  description: z.string().optional(),
  file: z.any().refine((value) => value instanceof File, 'Le fichier est requis.'),
});

const editSchema = z.object({
  registration_id: z.string().min(1, 'Veuillez sélectionner une inscription.'),
  title: z.string().min(1, 'Le nom du document est requis.'),
  description: z.string().optional(),
  file: z.any().optional(),
});

function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatFileSize(bytes) {
  if (!bytes) return '-';
  const number = Number(bytes);
  if (Number.isNaN(number)) return '-';
  if (number < 1024) return `${number} B`;
  if (number < 1024 * 1024) return `${(number / 1024).toFixed(1)} KB`;
  if (number < 1024 * 1024 * 1024) return `${(number / (1024 * 1024)).toFixed(1)} MB`;
  return `${(number / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}

function detectFileType(fileName = '') {
  const name = String(fileName).toLowerCase();
  if (name.endsWith('.pdf')) return { label: 'PDF', className: 'bg-rose-100 text-rose-700' };
  if (name.endsWith('.doc') || name.endsWith('.docx')) return { label: 'DOCX', className: 'bg-blue-100 text-blue-700' };
  if (name.endsWith('.ppt') || name.endsWith('.pptx')) return { label: 'PPT', className: 'bg-amber-100 text-amber-700' };
  if (name.endsWith('.zip') || name.endsWith('.rar')) return { label: 'ZIP', className: 'bg-violet-100 text-violet-700' };
  if (name.endsWith('.xlsx') || name.endsWith('.xls')) return { label: 'XLSX', className: 'bg-emerald-100 text-emerald-700' };
  if (name.endsWith('.png') || name.endsWith('.jpg') || name.endsWith('.jpeg') || name.endsWith('.webp')) return { label: 'IMAGE', className: 'bg-sky-100 text-sky-700' };
  return { label: 'FILE', className: 'bg-slate-100 text-slate-700' };
}

function UploadDocumentModal({ isOpen, onClose, onSubmit, isSaving, registrations }) {
  const { register, handleSubmit, reset, formState: { errors }, setValue, watch } = useForm({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      registration_id: '',
      title: '',
      description: '',
      file: undefined,
    },
  });

  const selectedFile = watch('file');

  useEffect(() => {
    if (!isOpen) {
      reset({ registration_id: '', title: '', description: '', file: undefined });
    }
  }, [isOpen, reset]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-2xl rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.16)]">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Uploader un document</p>
            <h2 className="text-2xl font-semibold text-slate-950">Nouveau document</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white p-2 text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-slate-700">Nom du document</label>
            <input {...register('title')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" placeholder="Support de cours – Module IA" />
            {errors.title ? <p className="mt-2 text-sm text-rose-600">{errors.title.message}</p> : null}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Inscription</label>
            <select {...register('registration_id')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none">
              <option value="">Sélectionner une inscription</option>
              {registrations.map((registration) => {
                const learnerName = [registration?.user?.first_name || '', registration?.user?.last_name || ''].filter(Boolean).join(' ').trim();
                const formationTitle = registration?.session?.formation?.title || registration?.formation_title || '-';
                return (
                  <option key={registration.registration_id || registration.id} value={registration.registration_id || registration.id}>
                    {learnerName || registration?.user?.email || 'Apprenant'} — {formationTitle}
                  </option>
                );
              })}
            </select>
            {errors.registration_id ? <p className="mt-2 text-sm text-rose-600">{errors.registration_id.message}</p> : null}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Fichier</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.rar,.xlsx,.png,.jpg,.jpeg"
              onChange={(event) => setValue('file', event.target.files?.[0] || undefined, { shouldValidate: true })}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
            />
            <p className="mt-2 text-xs text-slate-500">Formats autorisés : PDF, DOC, DOCX, PPT, PPTX, ZIP, RAR, XLSX, PNG, JPG. Taille max : 20 MB.</p>
            {errors.file ? <p className="mt-2 text-sm text-rose-600">{errors.file.message}</p> : null}
            {selectedFile ? <p className="mt-2 text-xs text-slate-600">Fichier sélectionné : {selectedFile.name}</p> : null}
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-slate-700">Description</label>
            <textarea {...register('description')} rows="4" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" placeholder="Ajouter une description ou un commentaire" />
          </div>

          <div className="md:col-span-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Annuler</button>
            <button type="submit" disabled={isSaving} className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />} Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditDocumentModal({ isOpen, document, onClose, onSubmit, isSaving, registrations }) {
  const { register, handleSubmit, reset, formState: { errors }, setValue, watch } = useForm({
    resolver: zodResolver(editSchema),
    defaultValues: {
      registration_id: document?.registrationId || document?.raw?.registration_id || document?.raw?.registrationId || '',
      title: document?.title || '',
      description: document?.description || '',
      file: undefined,
    },
  });

  const selectedFile = watch('file');

  useEffect(() => {
    if (document) {
      reset({
        registration_id: document.registrationId || document.raw?.registration_id || document.raw?.registrationId || '',
        title: document.title || '',
        description: document.description || '',
        file: undefined,
      });
    }
  }, [document, reset]);

  if (!isOpen || !document) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-2xl rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.16)]">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">Modifier le document</p>
            <h2 className="text-2xl font-semibold text-slate-950">{document.title}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white p-2 text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-slate-700">Nom du document</label>
            <input {...register('title')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
            {errors.title ? <p className="mt-2 text-sm text-rose-600">{errors.title.message}</p> : null}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Inscription</label>
            <select {...register('registration_id')} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none">
              <option value="">Sélectionner une inscription</option>
              {registrations.map((registration) => {
                const learnerName = [registration?.user?.first_name || '', registration?.user?.last_name || ''].filter(Boolean).join(' ').trim();
                const formationTitle = registration?.session?.formation?.title || registration?.formation_title || '-';
                return (
                  <option key={registration.registration_id || registration.id} value={registration.registration_id || registration.id}>
                    {learnerName || registration?.user?.email || 'Apprenant'} — {formationTitle}
                  </option>
                );
              })}
            </select>
            {errors.registration_id ? <p className="mt-2 text-sm text-rose-600">{errors.registration_id.message}</p> : null}
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Remplacer le fichier</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.rar,.xlsx,.png,.jpg,.jpeg"
              onChange={(event) => setValue('file', event.target.files?.[0] || undefined, { shouldValidate: true })}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none"
            />
            <p className="mt-2 text-xs text-slate-500">Laisser vide pour conserver le fichier actuel.</p>
            {selectedFile ? <p className="mt-2 text-xs text-slate-600">Nouveau fichier : {selectedFile.name}</p> : null}
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-slate-700">Description</label>
            <textarea {...register('description')} rows="4" className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
          </div>

          <div className="md:col-span-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Annuler</button>
            <button type="submit" disabled={isSaving} className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />} Enregistrer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteDocumentDialog({ isOpen, document, onClose, onConfirm, isDeleting }) {
  if (!isOpen || !document) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-md rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-600">Suppression</p>
          <h2 className="text-2xl font-semibold text-slate-950">Supprimer ce document ?</h2>
          <p className="text-sm leading-6 text-slate-600">Êtes-vous sûr de vouloir supprimer ce document ?</p>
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

export default function DocumentsPage() {
  const { documents, loading, error, createDocument, updateDocument, deleteDocument, refresh } = useDocuments();
  const [registrations, setRegistrations] = useState([]);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadRegistrations = async () => {
      try {
        const data = await registrationService.getAdminRegistrations();
        setRegistrations(Array.isArray(data) ? data : []);
      } catch (err) {
        toast.error(err?.message || 'Impossible de charger les inscriptions.');
      }
    };

    loadRegistrations();
  }, []);

  const openUpload = () => setIsUploadOpen(true);
  const closeUpload = () => setIsUploadOpen(false);
  const openEdit = (document) => {
    setSelectedDocument(document);
    setIsEditOpen(true);
  };
  const closeEdit = () => {
    setIsEditOpen(false);
    setSelectedDocument(null);
  };
  const openDelete = (document) => {
    setSelectedDocument(document);
    setIsDeleteOpen(true);
  };
  const closeDelete = () => {
    setIsDeleteOpen(false);
    setSelectedDocument(null);
  };

  const handleUploadSubmit = async (values) => {
    setIsSubmitting(true);
    try {
      if (!(values.file instanceof File)) {
        toast.error('Veuillez sélectionner un fichier valide.');
        return;
      }
      const fileSize = values.file.size || 0;
      if (fileSize > 20 * 1024 * 1024) {
        toast.error('Le fichier ne doit pas dépasser 20 MB.');
        return;
      }
      await createDocument({ registration_id: values.registration_id, title: values.title, description: values.description }, values.file);
      toast.success('Document ajouté avec succès.');
      setIsUploadOpen(false);
      await refresh();
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data?.errors?.[0]?.msg || err?.message || 'Erreur lors de l’ajout du document.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (values) => {
    if (!selectedDocument) return;
    setIsSubmitting(true);
    try {
      await updateDocument(selectedDocument.id, { registration_id: values.registration_id, title: values.title, description: values.description }, values.file);
      toast.success('Document mis à jour avec succès.');
      setIsEditOpen(false);
      setSelectedDocument(null);
      await refresh();
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data?.errors?.[0]?.msg || err?.message || 'Erreur lors de la modification.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!selectedDocument) return;
    setIsSubmitting(true);
    try {
      await deleteDocument(selectedDocument.id);
      toast.success('Document supprimé avec succès.');
      setIsDeleteOpen(false);
      setSelectedDocument(null);
      await refresh();
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data?.errors?.[0]?.msg || err?.message || 'Erreur lors de la suppression.';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownload = (document) => {
    if (document.fileUrl) {
      window.open(document.fileUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    toast.error('Aucun fichier disponible.');
  };

  const tableRows = useMemo(() => documents || [], [documents]);

  return (
    <div className="space-y-6">
      <AdminHeader />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold text-slate-950">Gestion des documents</h1>
          <p className="text-sm text-slate-500">{tableRows.length} document{tableRows.length > 1 ? 's' : ''}</p>
        </div>

        <button type="button" onClick={openUpload} className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
          <Upload className="mr-2 h-4 w-4" /> Uploader un document
        </button>
      </div>

      <div className="overflow-hidden rounded-4xl border border-slate-200 bg-white p-6 shadow-sm">
        {error ? <div className="mb-6 rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div> : null}

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex animate-pulse items-center gap-4 rounded-3xl bg-slate-100 px-4 py-5">
                <div className="h-12 w-12 rounded-2xl bg-slate-200" />
                <div className="grid flex-1 gap-3 md:grid-cols-5">
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : tableRows.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-600">Aucun document disponible</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm text-slate-700">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                <tr>
                  <th className="px-4 py-3">Document</th>
                  <th className="px-4 py-3">Formation</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Taille</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {tableRows.map((document) => {
                  const typeBadge = detectFileType(document.fileName || document.title || document.fileUrl || '');
                  const sizeValue = document.fileSize || '';
                  const formattedSize = typeof sizeValue === 'number' ? formatFileSize(sizeValue) : sizeValue;
                  return (
                    <tr key={document.id} className="hover:bg-slate-50">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">{document.title}</div>
                            <div className="mt-1 text-xs text-slate-500">{document.fileName || document.title}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">{document.formation || '-'}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${typeBadge.className}`}>{typeBadge.label}</span>
                      </td>
                      <td className="px-4 py-4">{formattedSize}</td>
                      <td className="px-4 py-4">{formatDate(document.createdAt)}</td>
                      <td className="px-4 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button type="button" onClick={() => handleDownload(document)} className="inline-flex items-center rounded-full border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-100" title="Télécharger">
                            <FileDown className="h-4 w-4" />
                          </button>
                          <button type="button" onClick={() => openEdit(document)} className="inline-flex items-center rounded-full border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-100" title="Modifier">
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button type="button" onClick={() => openDelete(document)} className="inline-flex items-center rounded-full border border-slate-200 bg-white p-2 text-rose-600 transition hover:bg-rose-50" title="Supprimer">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <UploadDocumentModal isOpen={isUploadOpen} onClose={closeUpload} onSubmit={handleUploadSubmit} isSaving={isSubmitting} registrations={registrations} />
      <EditDocumentModal isOpen={isEditOpen} document={selectedDocument} onClose={closeEdit} onSubmit={handleEditSubmit} isSaving={isSubmitting} registrations={registrations} />
      <DeleteDocumentDialog isOpen={isDeleteOpen} document={selectedDocument} onClose={closeDelete} onConfirm={handleDeleteConfirm} isDeleting={isSubmitting} />
    </div>
  );
}
