import api from './api';

const resolveAssetUrl = (value) => {
  if (!value) return '';
  if (/^https?:\/\//i.test(value)) return value;

  const apiUrl = import.meta.env.VITE_API_URL || '/api';
  const baseUrl = apiUrl.replace(/\/api\/?$/, '');

  if (value.startsWith('/')) {
    return `${baseUrl}${value}`;
  }

  return `${baseUrl}/${value}`;
};

export const normalizeDocument = (item = {}) => {
  const id = item.document_id || item.id || item._id || null;
  const formationName = item.formation?.title || item.formation?.name || item.formation_title || item.formationName || item.formation || '';
  const title = item.title || item.document_name || item.name || item.documentName || '';
  const fileName = item.file_name || item.filename || item.fileName || title || '';
  const registrationId = item.registration_id || item.registrationId || item.registration?.registration_id || item.registration?.registrationId || '';
  const fileUrl = resolveAssetUrl(item.file_url || item.url || item.document_url || item.filepath || item.file_path || item.path || '');
  const fileType = item.document_type || item.type || item.fileType || '';

  return {
    id,
    documentId: id,
    title,
    registrationId,
    description: item.description || item.details || '',
    formationId: item.formation_id || item.formation?.formation_id || item.formation?.id || item.formationId || '',
    formation: formationName || '-',
    fileUrl,
    fileName,
    fileType,
    fileSize: item.file_size || item.size || item.fileSize || '',
    createdAt: item.created_at || item.createdAt || item.date || '',
    raw: item,
  };
};

const buildFormData = (payload = {}, file) => {
  const formData = new FormData();
  const registrationId = payload.registration_id ?? payload.registrationId ?? '';
  formData.append('registration_id', registrationId);
  formData.append('registrationId', registrationId);
  formData.append('title', payload.title || '');
  formData.append('description', payload.description || '');

  if (file) {
    formData.append('file', file);
  }

  return formData;
};

export async function getDocuments() {
  const response = await api.get('/documents');
  const data = response.data?.data || response.data || [];
  return Array.isArray(data) ? data.map(normalizeDocument) : [];
}

export async function getDocument(id) {
  const response = await api.get(`/documents/${id}`);
  const data = response.data?.data || response.data || {};
  return normalizeDocument(data);
}

export async function createDocument(payload = {}, file) {
  const formData = buildFormData(payload, file);
  const response = await api.post('/documents', formData);
  const data = response.data?.data || response.data || {};
  return normalizeDocument(data);
}

export async function updateDocument(id, payload = {}, file) {
  const formData = buildFormData(payload, file);
  const response = await api.put(`/documents/${id}`, formData);
  const data = response.data?.data || response.data || {};
  return normalizeDocument(data);
}

export async function deleteDocument(id) {
  return api.delete(`/documents/${id}`);
}

const documentService = {
  getDocuments,
  getDocument,
  createDocument,
  updateDocument,
  deleteDocument,
};

export default documentService;
