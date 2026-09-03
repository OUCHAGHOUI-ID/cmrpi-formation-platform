import api from './api';

let _cacheDocuments = null;

// =====================================================
// URL FICHIER
// =====================================================

const resolveAssetUrl = (value) => {
  if (!value) return '';

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  const apiUrl = import.meta.env.VITE_API_URL || '/api';
  const baseUrl = apiUrl.replace(/\/api\/?$/, '');

  if (value.startsWith('/')) {
    return `${baseUrl}${value}`;
  }

  return `${baseUrl}/${value}`;
};


// =====================================================
// NORMALISER DOCUMENT
// =====================================================

export const normalizeDocument = (item = {}) => {

  const id =
    item.document_id ||
    item.documentId ||
    item.id ||
    item._id ||
    null;


  const title =
    item.title ||
    item.document_name ||
    item.name ||
    item.documentName ||
    '';


  const formationName =
    item.formation_title ||
    item.formation_name ||
    item.formation?.title ||
    item.formation?.name ||
    item.formationName ||
    item.formation ||
    '';


  const formationId =
    item.formation_id ||
    item.formationId ||
    item.formation?.formation_id ||
    item.formation?.id ||
    '';


  const registrationId =
    item.registration_id ||
    item.registrationId ||
    item.registration?.registration_id ||
    item.registration?.registrationId ||
    '';


  const fileUrl =
    resolveAssetUrl(
      item.file_url ||
      item.fileUrl ||
      item.url ||
      item.document_url ||
      item.filepath ||
      item.file_path ||
      item.path ||
      ''
    );


  const fileName =
    item.file_name ||
    item.filename ||
    item.fileName ||
    (
      item.file_url
        ? String(item.file_url).split('/').pop()
        : ''
    ) ||
    title ||
    '';


  const fileType =
    item.document_type ||
    item.file_type ||
    item.fileType ||
    item.type ||
    '';


  const fileSize =
    item.file_size ??
    item.fileSize ??
    item.size ??
    '';


  const createdAt =
    item.created_at ||
    item.createdAt ||
    item.uploaded_at ||
    item.date ||
    '';


  return {
    id,
    documentId: id,

    title,

    formationId,
    formation: formationName || '-',

    registrationId,

    description:
      item.description ||
      item.details ||
      '',

    fileUrl,
    fileName,
    fileType,
    fileSize,

    createdAt,

    raw: item,
  };
};


// =====================================================
// GET TOUS LES DOCUMENTS
// =====================================================

export async function getAllDocuments() {

  const response =
    await api.get('/documents');

  const data =
    response.data?.data ||
    response.data ||
    [];

  if (!Array.isArray(data)) {
    return [];
  }

  const mapped = data.map(normalizeDocument);
  _cacheDocuments = mapped;
  return mapped;
}


// =====================================================
// ALIAS GET DOCUMENTS
// =====================================================

export async function getDocuments() {
  return getAllDocuments();
}


// =====================================================
// GET DOCUMENT PAR ID
// =====================================================

export async function getDocument(id) {

  const response =
    await api.get(`/documents/${id}`);

  const data =
    response.data?.data ||
    response.data ||
    {};

  return normalizeDocument(data);
}

export function getCachedDocuments() {
  return _cacheDocuments;
}


// =====================================================
// FORM DATA
// =====================================================

const buildFormData = (
  payload = {},
  file
) => {

  const formData =
    new FormData();


  // ---------------------------------------------
  // FORMATION
  // ---------------------------------------------

  const formationId =
    payload.formation_id ??
    payload.formationId ??
    '';


  formData.append(
    'formation_id',
    formationId
  );


  // ---------------------------------------------
  // REGISTRATION
  // ---------------------------------------------

  const registrationId =
    payload.registration_id ??
    payload.registrationId ??
    '';


  // On l'envoie seulement s'il existe
  if (registrationId !== '') {

    formData.append(
      'registration_id',
      registrationId
    );

  }


  // ---------------------------------------------
  // TITRE
  // ---------------------------------------------

  formData.append(
    'title',
    payload.title || ''
  );


  // ---------------------------------------------
  // DESCRIPTION
  // ---------------------------------------------

  formData.append(
    'description',
    payload.description || ''
  );


  // ---------------------------------------------
  // FICHIER
  // ---------------------------------------------

  if (file) {

    formData.append(
      'file',
      file
    );

  }


  return formData;
};


// =====================================================
// CREATE
// =====================================================

export async function createDocument(
  payload = {},
  file
) {

  const formData =
    buildFormData(
      payload,
      file
    );


  const response =
    await api.post(
      '/documents',
      formData
    );


  const data =
    response.data?.data ||
    response.data ||
    {};


  return normalizeDocument(data);
}


// =====================================================
// UPDATE
// =====================================================

export async function updateDocument(
  id,
  payload = {},
  file
) {

  const formData =
    buildFormData(
      payload,
      file
    );


  const response =
    await api.put(
      `/documents/${id}`,
      formData
    );


  const data =
    response.data?.data ||
    response.data ||
    {};


  return normalizeDocument(data);
}


// =====================================================
// DELETE
// =====================================================

export async function deleteDocument(id) {

  return api.delete(
    `/documents/${id}`
  );
};


// =====================================================
// EXPORT DEFAULT
// =====================================================

const documentService = {

  getAllDocuments,

  getDocuments,

  getDocument,

  createDocument,

  updateDocument,

  deleteDocument,

};


export default documentService;