import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Edit3,
  FileDown,
  FileText,
  Loader2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

import AdminHeader from './components/AdminHeader';

import useDocuments from '../../hooks/useDocuments';

import formationService from '../../services/formation.service';


// =====================================================
// VALIDATION
// =====================================================

const uploadSchema = z.object({

  formation_id:
    z.string()
      .min(1, 'Veuillez sélectionner une formation.'),

  title:
    z.string()
      .min(1, 'Le nom du document est requis.'),

  description:
    z.string()
      .optional(),

  file:
    z.any()
      .refine(
        (value) => value instanceof File,
        'Le fichier est requis.'
      ),

});


const editSchema = z.object({

  formation_id:
    z.string()
      .min(1, 'Veuillez sélectionner une formation.'),

  title:
    z.string()
      .min(1, 'Le nom du document est requis.'),

  description:
    z.string()
      .optional(),

  file:
    z.any()
      .optional(),

});


// =====================================================
// DATE
// =====================================================

function formatDate(value) {

  if (!value) {
    return '-';
  }

  const date =
    new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '-';
  }

  return date.toLocaleDateString(
    'fr-FR',
    {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }
  );
}


// =====================================================
// TAILLE
// =====================================================

function formatFileSize(bytes) {

  if (
    bytes === null ||
    bytes === undefined ||
    bytes === ''
  ) {
    return '-';
  }

  const number =
    Number(bytes);

  if (Number.isNaN(number)) {
    return '-';
  }

  if (number === 0) {
    return '-';
  }

  if (number < 1024) {
    return `${number} B`;
  }

  if (number < 1024 * 1024) {
    return `${(
      number / 1024
    ).toFixed(1)} KB`;
  }

  if (number < 1024 * 1024 * 1024) {
    return `${(
      number /
      (1024 * 1024)
    ).toFixed(1)} MB`;
  }

  return `${(
    number /
    (1024 * 1024 * 1024)
  ).toFixed(1)} GB`;
}


// =====================================================
// TYPE
// =====================================================

function detectFileType(
  type = '',
  fileName = ''
) {

  const value =
    String(
      type ||
      fileName ||
      ''
    ).toLowerCase();


  if (
    value.includes('pdf') ||
    value.endsWith('.pdf')
  ) {

    return {
      label: 'PDF',
      className:
        'bg-rose-100 text-rose-700',
    };

  }


  if (
    value.includes('doc') ||
    value.endsWith('.doc') ||
    value.endsWith('.docx')
  ) {

    return {
      label: 'DOCX',
      className:
        'bg-blue-100 text-blue-700',
    };

  }


  if (
    value.includes('ppt') ||
    value.endsWith('.ppt') ||
    value.endsWith('.pptx')
  ) {

    return {
      label: 'PPT',
      className:
        'bg-amber-100 text-amber-700',
    };

  }


  if (
    value.includes('zip') ||
    value.includes('rar') ||
    value.endsWith('.zip') ||
    value.endsWith('.rar')
  ) {

    return {
      label: 'ZIP',
      className:
        'bg-violet-100 text-violet-700',
    };

  }


  if (
    value.includes('xls') ||
    value.endsWith('.xls') ||
    value.endsWith('.xlsx')
  ) {

    return {
      label: 'XLSX',
      className:
        'bg-emerald-100 text-emerald-700',
    };

  }


  if (
    value.includes('png') ||
    value.includes('jpg') ||
    value.includes('jpeg') ||
    value.includes('image')
  ) {

    return {
      label: 'IMAGE',
      className:
        'bg-sky-100 text-sky-700',
    };

  }


  return {
    label:
      type
        ? String(type).toUpperCase()
        : 'FILE',

    className:
      'bg-slate-100 text-slate-700',
  };
}


// =====================================================
// MODAL AJOUT
// =====================================================

function UploadDocumentModal({
  isOpen,
  onClose,
  onSubmit,
  isSaving,
  formations,
}) {

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
    setValue,
    watch,
  } = useForm({

    resolver:
      zodResolver(
        uploadSchema
      ),

    defaultValues: {

      formation_id: '',
      title: '',
      description: '',
      file: undefined,

    },

  });


  const selectedFile =
    watch('file');


  useEffect(() => {

    if (!isOpen) {

      reset({

        formation_id: '',
        title: '',
        description: '',
        file: undefined,

      });

    }

  }, [
    isOpen,
    reset,
  ]);


  if (!isOpen) {
    return null;
  }


  return (

    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">

      <div className="w-full max-w-2xl rounded-[24px] border border-slate-200 bg-white p-6 shadow-2xl">

        <div className="flex items-start justify-between gap-4">

          <div>

            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
              Uploader un document
            </p>

            <h2 className="mt-2 text-2xl font-semibold text-slate-950">
              Nouveau document
            </h2>

          </div>


          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-slate-200 bg-white p-2 text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>

        </div>


        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-6 grid gap-5 md:grid-cols-2"
        >

          {/* TITRE */}

          <div className="md:col-span-2">

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Nom du document
            </label>

            <input
              {...register('title')}
              placeholder="Support IA"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none"
            />

            {errors.title && (

              <p className="mt-2 text-sm text-rose-600">
                {errors.title.message}
              </p>

            )}

          </div>


          {/* FORMATION */}

          <div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Formation
            </label>

            <select
              {...register('formation_id')}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none"
            >

              <option value="">
                Sélectionner une formation
              </option>


              {formations.map(
                (formation) => {

                  const id =
                    formation.formation_id ||
                    formation.id;

                  const title =
                    formation.title ||
                    formation.name ||
                    'Formation';


                  return (

                    <option
                      key={id}
                      value={id}
                    >
                      {title}
                    </option>

                  );

                }
              )}

            </select>


            {errors.formation_id && (

              <p className="mt-2 text-sm text-rose-600">
                {errors.formation_id.message}
              </p>

            )}

          </div>


          {/* FICHIER */}

          <div>

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Fichier
            </label>

            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.rar,.xlsx,.png,.jpg,.jpeg"
              onChange={(event) => {

                setValue(
                  'file',
                  event.target.files?.[0] ||
                  undefined,
                  {
                    shouldValidate: true,
                  }
                );

              }}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
            />


            <p className="mt-2 text-xs text-slate-500">
              Taille maximale : 20 MB
            </p>


            {errors.file && (

              <p className="mt-2 text-sm text-rose-600">
                {errors.file.message}
              </p>

            )}


            {selectedFile && (

              <p className="mt-2 text-xs text-slate-600">
                Fichier : {selectedFile.name}
              </p>

            )}

          </div>


          {/* DESCRIPTION */}

          <div className="md:col-span-2">

            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Description
            </label>

            <textarea
              {...register('description')}
              rows="4"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none"
            />

          </div>


          {/* ACTIONS */}

          <div className="md:col-span-2 flex justify-end gap-3">

            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold"
            >
              Annuler
            </button>


            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white"
            >

              {isSaving ? (

                <Loader2 className="mr-2 h-4 w-4 animate-spin" />

              ) : (

                <Upload className="mr-2 h-4 w-4" />

              )}

              Enregistrer

            </button>

          </div>

        </form>

      </div>

    </div>

  );
}


// =====================================================
// MODAL MODIFICATION
// =====================================================

function EditDocumentModal({
  isOpen,
  document,
  onClose,
  onSubmit,
  isSaving,
  formations,
}) {

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({

    resolver:
      zodResolver(
        editSchema
      ),

  });


  const selectedFile =
    watch('file');


  useEffect(() => {

    if (document) {

      reset({

        formation_id:
          String(
            document.formationId ||
            document.raw?.formation_id ||
            ''
          ),

        title:
          document.title || '',

        description:
          document.description || '',

        file:
          undefined,

      });

    }

  }, [
    document,
    reset,
  ]);


  if (
    !isOpen ||
    !document
  ) {

    return null;

  }


  return (

    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">

      <div className="w-full max-w-2xl rounded-[24px] border border-slate-200 bg-white p-6 shadow-2xl">

        <div className="flex items-start justify-between">

          <div>

            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
              Modifier le document
            </p>

            <h2 className="mt-2 text-2xl font-semibold">
              {document.title}
            </h2>

          </div>


          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-slate-200 p-2"
          >
            <X className="h-4 w-4" />
          </button>

        </div>


        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-6 grid gap-5 md:grid-cols-2"
        >

          <div className="md:col-span-2">

            <label className="mb-2 block text-sm font-semibold">
              Nom du document
            </label>

            <input
              {...register('title')}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
            />

            {errors.title && (

              <p className="mt-2 text-sm text-rose-600">
                {errors.title.message}
              </p>

            )}

          </div>


          <div>

            <label className="mb-2 block text-sm font-semibold">
              Formation
            </label>

            <select
              {...register('formation_id')}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
            >

              <option value="">
                Sélectionner une formation
              </option>

              {formations.map(
                (formation) => {

                  const id =
                    formation.formation_id ||
                    formation.id;

                  const title =
                    formation.title ||
                    formation.name ||
                    'Formation';


                  return (

                    <option
                      key={id}
                      value={id}
                    >
                      {title}
                    </option>

                  );

                }
              )}

            </select>


            {errors.formation_id && (

              <p className="mt-2 text-sm text-rose-600">
                {errors.formation_id.message}
              </p>

            )}

          </div>


          <div>

            <label className="mb-2 block text-sm font-semibold">
              Remplacer le fichier
            </label>

            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.rar,.xlsx,.png,.jpg,.jpeg"
              onChange={(event) => {

                setValue(
                  'file',
                  event.target.files?.[0] ||
                  undefined
                );

              }}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
            />


            {selectedFile && (

              <p className="mt-2 text-xs text-slate-600">
                Nouveau fichier : {selectedFile.name}
              </p>

            )}

          </div>


          <div className="md:col-span-2">

            <label className="mb-2 block text-sm font-semibold">
              Description
            </label>

            <textarea
              {...register('description')}
              rows="4"
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
            />

          </div>


          <div className="md:col-span-2 flex justify-end gap-3">

            <button
              type="button"
              onClick={onClose}
              className="rounded-2xl border border-slate-200 px-4 py-3"
            >
              Annuler
            </button>


            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center rounded-2xl bg-blue-600 px-4 py-3 font-semibold text-white"
            >

              {isSaving ? (

                <Loader2 className="mr-2 h-4 w-4 animate-spin" />

              ) : (

                <Upload className="mr-2 h-4 w-4" />

              )}

              Enregistrer

            </button>

          </div>

        </form>

      </div>

    </div>

  );
}


// =====================================================
// DIALOG DELETE
// =====================================================

function DeleteDocumentDialog({
  isOpen,
  document,
  onClose,
  onConfirm,
  isDeleting,
}) {

  if (
    !isOpen ||
    !document
  ) {

    return null;

  }


  return (

    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">

      <div className="w-full max-w-md rounded-4xl bg-white p-6 shadow-2xl">

        <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-600">
          Suppression
        </p>

        <h2 className="mt-3 text-2xl font-semibold">
          Supprimer ce document ?
        </h2>

        <p className="mt-3 text-sm text-slate-600">
          Êtes-vous sûr de vouloir supprimer ce document ?
        </p>


        <div className="mt-6 flex justify-end gap-3">

          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border border-slate-200 px-4 py-3"
          >
            Annuler
          </button>


          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center rounded-2xl bg-rose-600 px-4 py-3 font-semibold text-white"
          >

            {isDeleting && (

              <Loader2 className="mr-2 h-4 w-4 animate-spin" />

            )}

            Supprimer

          </button>

        </div>

      </div>

    </div>

  );
}


// =====================================================
// PAGE ADMIN
// =====================================================

export default function DocumentsPage() {

  const {
    documents,
    loading,
    error,
    createDocument,
    updateDocument,
    deleteDocument,
    refresh,
  } = useDocuments();


  const [
    formations,
    setFormations,
  ] = useState([]);


  const [
    isUploadOpen,
    setIsUploadOpen,
  ] = useState(false);


  const [
    isEditOpen,
    setIsEditOpen,
  ] = useState(false);


  const [
    isDeleteOpen,
    setIsDeleteOpen,
  ] = useState(false);


  const [
    selectedDocument,
    setSelectedDocument,
  ] = useState(null);


  const [
    isSubmitting,
    setIsSubmitting,
  ] = useState(false);


  // ===================================================
  // CHARGER FORMATIONS
  // ===================================================

  useEffect(() => {

    const loadFormations =
      async () => {

        try {

          const data =
            await formationService.getFormations();

          setFormations(
            Array.isArray(data)
              ? data
              : []
          );

        } catch (err) {

          console.error(
            'Erreur formations:',
            err
          );

          toast.error(
            'Impossible de charger les formations.'
          );

        }

      };


    loadFormations();

  }, []);


  // ===================================================
  // UPLOAD
  // ===================================================

  const handleUploadSubmit =
    async (values) => {

      setIsSubmitting(true);

      try {

        if (
          !(values.file instanceof File)
        ) {

          toast.error(
            'Veuillez sélectionner un fichier.'
          );

          return;

        }


        if (
          values.file.size >
          20 * 1024 * 1024
        ) {

          toast.error(
            'Le fichier ne doit pas dépasser 20 MB.'
          );

          return;

        }


        await createDocument(

          {

            formation_id:
              Number(
                values.formation_id
              ),

            title:
              values.title,

            description:
              values.description,

          },

          values.file

        );


        toast.success(
          'Document ajouté avec succès.'
        );


        setIsUploadOpen(false);

        await refresh();

      } catch (err) {

        console.error(
          'Erreur création document:',
          err
        );


        const message =
          err?.response?.data?.message ||
          err?.message ||
          'Erreur lors de l’ajout du document.';


        toast.error(message);

      } finally {

        setIsSubmitting(false);

      }

    };


  // ===================================================
  // UPDATE
  // ===================================================

  const handleEditSubmit =
    async (values) => {

      if (!selectedDocument) {
        return;
      }


      setIsSubmitting(true);

      try {

        await updateDocument(

          selectedDocument.id,

          {

            formation_id:
              Number(
                values.formation_id
              ),

            title:
              values.title,

            description:
              values.description,

          },

          values.file

        );


        toast.success(
          'Document mis à jour avec succès.'
        );


        setIsEditOpen(false);

        setSelectedDocument(null);

        await refresh();

      } catch (err) {

        console.error(
          'Erreur modification document:',
          err
        );


        toast.error(
          err?.response?.data?.message ||
          err?.message ||
          'Erreur lors de la modification.'
        );

      } finally {

        setIsSubmitting(false);

      }

    };


  // ===================================================
  // DELETE
  // ===================================================

  const handleDeleteConfirm =
    async () => {

      if (!selectedDocument) {
        return;
      }


      setIsSubmitting(true);

      try {

        await deleteDocument(
          selectedDocument.id
        );


        toast.success(
          'Document supprimé avec succès.'
        );


        setIsDeleteOpen(false);

        setSelectedDocument(null);

        await refresh();

      } catch (err) {

        toast.error(
          err?.response?.data?.message ||
          err?.message ||
          'Erreur lors de la suppression.'
        );

      } finally {

        setIsSubmitting(false);

      }

    };


  // ===================================================
  // DOWNLOAD
  // ===================================================

  const handleDownload =
    (document) => {

      if (
        document.fileUrl
      ) {

        window.open(
          document.fileUrl,
          '_blank',
          'noopener,noreferrer'
        );

        return;

      }


      toast.error(
        'Aucun fichier disponible.'
      );

    };


  // ===================================================
  // ROWS
  // ===================================================

  const tableRows =
    useMemo(
      () => documents || [],
      [documents]
    );


  // ===================================================
  // RENDER
  // ===================================================

  return (

    <div className="space-y-6">

      <AdminHeader />


      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">

        <div>

          <h1 className="text-4xl font-semibold text-slate-950">
            Gestion des documents
          </h1>

          <p className="mt-2 text-sm text-slate-500">

            {tableRows.length}

            {' '}

            document
            {tableRows.length > 1 ? 's' : ''}

          </p>

        </div>


        <button
          type="button"
          onClick={() =>
            setIsUploadOpen(true)
          }
          className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white"
        >

          <Upload className="mr-2 h-4 w-4" />

          Uploader un document

        </button>

      </div>


      <div className="overflow-hidden rounded-4xl border border-slate-200 bg-white p-6 shadow-sm">

        {error && (

          <div className="mb-6 rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>

        )}


        {loading ? (

          <div className="flex items-center justify-center py-12">

            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />

          </div>

        ) : tableRows.length === 0 ? (

          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">

            <FileText className="mx-auto h-10 w-10 text-slate-400" />

            <p className="mt-4 text-sm text-slate-600">
              Aucun document disponible
            </p>

          </div>

        ) : (

          <div className="overflow-x-auto">

            <table className="min-w-full text-sm">

              <thead className="bg-slate-50">

                <tr>

                  <th className="px-4 py-3 text-left">
                    Document
                  </th>

                  <th className="px-4 py-3 text-left">
                    Formation
                  </th>

                  <th className="px-4 py-3 text-left">
                    Type
                  </th>

                  <th className="px-4 py-3 text-left">
                    Taille
                  </th>

                  <th className="px-4 py-3 text-left">
                    Date
                  </th>

                  <th className="px-4 py-3 text-left">
                    Actions
                  </th>

                </tr>

              </thead>


              <tbody className="divide-y divide-slate-200">

                {tableRows.map(
                  (document) => {

                    const type =
                      detectFileType(
                        document.fileType,
                        document.fileName
                      );


                    return (

                      <tr
                        key={
                          document.id
                        }
                        className="hover:bg-slate-50"
                      >

                        {/* DOCUMENT */}

                        <td className="px-4 py-4">

                          <div className="flex items-center gap-3">

                            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100">

                              <FileText className="h-5 w-5 text-slate-600" />

                            </div>


                            <div>

                              <div className="font-semibold text-slate-900">
                                {document.title}
                              </div>

                            </div>

                          </div>

                        </td>


                        {/* FORMATION */}

                        <td className="px-4 py-4 text-slate-700">

                          {document.formation || '-'}

                        </td>


                        {/* TYPE */}

                        <td className="px-4 py-4">

                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${type.className}`}
                          >
                            {type.label}
                          </span>

                        </td>


                        {/* TAILLE */}

                        <td className="px-4 py-4">

                          {formatFileSize(
                            document.fileSize
                          )}

                        </td>


                        {/* DATE */}

                        <td className="px-4 py-4">

                          {formatDate(
                            document.createdAt
                          )}

                        </td>


                        {/* ACTIONS */}

                        <td className="px-4 py-4">

                          <div className="flex gap-2">

                            <button
                              type="button"
                              onClick={() =>
                                handleDownload(
                                  document
                                )
                              }
                              className="rounded-full border border-slate-200 p-2"
                              title="Télécharger"
                            >
                              <FileDown className="h-4 w-4" />
                            </button>


                            <button
                              type="button"
                              onClick={() => {

                                setSelectedDocument(
                                  document
                                );

                                setIsEditOpen(
                                  true
                                );

                              }}
                              className="rounded-full border border-slate-200 p-2"
                              title="Modifier"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>


                            <button
                              type="button"
                              onClick={() => {

                                setSelectedDocument(
                                  document
                                );

                                setIsDeleteOpen(
                                  true
                                );

                              }}
                              className="rounded-full border border-slate-200 p-2 text-rose-600"
                              title="Supprimer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>

                          </div>

                        </td>

                      </tr>

                    );

                  }
                )}

              </tbody>

            </table>

          </div>

        )}

      </div>


      {/* MODALS */}

      <UploadDocumentModal
        isOpen={isUploadOpen}
        onClose={() =>
          setIsUploadOpen(false)
        }
        onSubmit={
          handleUploadSubmit
        }
        isSaving={
          isSubmitting
        }
        formations={
          formations
        }
      />


      <EditDocumentModal
        isOpen={isEditOpen}
        document={
          selectedDocument
        }
        onClose={() => {

          setIsEditOpen(false);

          setSelectedDocument(null);

        }}
        onSubmit={
          handleEditSubmit
        }
        isSaving={
          isSubmitting
        }
        formations={
          formations
        }
      />


      <DeleteDocumentDialog
        isOpen={isDeleteOpen}
        document={
          selectedDocument
        }
        onClose={() => {

          setIsDeleteOpen(false);

          setSelectedDocument(null);

        }}
        onConfirm={
          handleDeleteConfirm
        }
        isDeleting={
          isSubmitting
        }
      />

    </div>

  );
}