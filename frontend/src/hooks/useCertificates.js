import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getCertificatePdfUrl, getCertificates, createCertificate, updateCertificate, deleteCertificate } from '../services/certificate.service';

function getFullName(candidate) {
  const firstName = candidate?.first_name || candidate?.prenom || candidate?.user?.first_name || '';
  const lastName = candidate?.last_name || candidate?.nom || candidate?.user?.last_name || '';
  return [firstName, lastName].filter(Boolean).join(' ').trim() || '-';
}

function getEmail(candidate) {
  return candidate?.email || candidate?.user?.email || '-';
}

function getFormationName(candidate) {
  return (
    candidate?.formation_title ||
    candidate?.formation?.title ||
    candidate?.formation?.name ||
    candidate?.session?.formation?.title ||
    candidate?.session?.formation?.name ||
    '-'
  );
}

function getSessionName(candidate) {
  return candidate?.session_name || candidate?.session?.session_name || candidate?.session?.name || candidate?.session?.title || '-';
}

function normalizeCertificate(rawCertificate) {
  const registration = rawCertificate?.registration || rawCertificate?.registration_data || rawCertificate?.registrationDetails || null;
  const learnerName = rawCertificate?.learner_name || rawCertificate?.full_name || rawCertificate?.user_full_name || rawCertificate?.first_name || null;
  const learner = learnerName || getFullName(registration?.user || registration?.learner || registration);
  const email = rawCertificate?.email || getEmail(registration?.user || registration?.learner || registration);
  const formation = rawCertificate?.formation_title || getFormationName(registration?.session?.formation || registration?.formation || registration?.session || registration);
  const session = rawCertificate?.session_name || getSessionName(registration?.session || registration);

  return {
    id: rawCertificate?.certificate_id || rawCertificate?.id || rawCertificate?._id || null,
    certificateNumber: rawCertificate?.certificate_number || rawCertificate?.certificateNumber || '-',
    issueDate: rawCertificate?.issue_date || rawCertificate?.issueDate || null,
    pdfUrl: rawCertificate?.pdf_url || rawCertificate?.pdfUrl || '',
    registrationId: rawCertificate?.registration_id || registration?.registration_id || registration?.id || null,
    learner: learner || '-',
    email: email || '-',
    formation: formation || '-',
    session: session || '-',
    raw: rawCertificate,
  };
}

export default function useCertificates() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getCertificates();
      const normalized = Array.isArray(data) ? data.map((item) => ({ ...normalizeCertificate(item), pdfUrl: getCertificatePdfUrl(item?.pdf_url || item?.pdfUrl || '') })) : [];
      setCertificates(normalized);
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Impossible de charger les certificats.';
      setError(message);
      toast.error(message);
      setCertificates([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleCreateCertificate = useCallback(async (payload) => {
    const created = await createCertificate(payload);
    await refresh();
    return created;
  }, [refresh]);

  const handleUpdateCertificate = useCallback(async (id, payload) => {
    const updated = await updateCertificate(id, payload);
    await refresh();
    return updated;
  }, [refresh]);

  const handleDeleteCertificate = useCallback(async (id) => {
    await deleteCertificate(id);
    await refresh();
  }, [refresh]);

  return {
    loading,
    error,
    certificates,
    createCertificate: handleCreateCertificate,
    updateCertificate: handleUpdateCertificate,
    deleteCertificate: handleDeleteCertificate,
    refresh,
  };
}
