import api from './api';

const RESOURCE = '/temoignages';

export async function createTemoignage(formData) {
  // formData must be a FormData instance
  const resp = await api.post(RESOURCE, formData);
  return resp.data;
}

export async function getMyTemoignages() {
  const resp = await api.get(`${RESOURCE}/me`);
  return resp.data;
}

export async function getAllTemoignages() {
  const resp = await api.get(RESOURCE);
  return resp.data;
}

export async function getTemoignagesPublies() {
  const resp = await api.get(`${RESOURCE}/publies`);
  return resp.data;
}

export async function updateTemoignage(id, data) {
  const resp = await api.put(`${RESOURCE}/${id}`, data);
  return resp.data;
}

export async function deleteTemoignage(id) {
  const resp = await api.delete(`${RESOURCE}/${id}`);
  return resp.data;
}

export default { createTemoignage, getMyTemoignages, getAllTemoignages, getTemoignagesPublies, updateTemoignage, deleteTemoignage };
