import { useEffect, useState } from 'react';
import { Award, Eye, FileText, RefreshCcw } from 'lucide-react';
import toast from 'react-hot-toast';
import { getCertificatePdfUrl, getCertificates } from '../../services/certificate.service';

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

export default function CertificatsApprenant() {
  const [certificates, setCertificates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCertificates();
  }, []);

  const fetchCertificates = async () => {
    setIsLoading(true);
    setError('');

    try {
      const data = await getCertificates();
      setCertificates(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Impossible de charger vos certificats.';
      setError(message);
      toast.error(message);
      setCertificates([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleView = (certificate) => {
    const pdfUrl = getCertificatePdfUrl(certificate.pdf_url || certificate.pdfUrl);
    if (pdfUrl) {
      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    toast('Aucun PDF disponible pour ce certificat.', { icon: 'ℹ️' });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Mes certificats</p>
          <h1 className="text-4xl font-semibold text-slate-950">Mes certificats</h1>
        </div>
        <p className="max-w-2xl text-sm text-slate-600">Vous pouvez consulter tous vos certificats émis et télécharger leurs copies en PDF.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="rounded-4xl border border-slate-200 bg-slate-50 p-6 shadow-sm shadow-slate-200/20">
          <p className="text-sm uppercase tracking-[0.18em] text-slate-500">Certificats obtenus</p>
          <p className="mt-3 text-4xl font-semibold text-slate-950">{certificates.length}</p>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Retrouvez ici l’historique de vos certificats délivrés par les formations auxquelles vous avez participé.</p>
        </div>

        <button
          type="button"
          onClick={fetchCertificates}
          className="inline-flex items-center justify-center gap-2 rounded-3xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          <RefreshCcw size={18} /> Rafraîchir
        </button>
      </div>

      {error ? (
        <div className="rounded-4xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700 shadow-sm shadow-rose-100">
          {error}
        </div>
      ) : null}

      {isLoading ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="animate-pulse overflow-hidden rounded-4xl bg-slate-100 p-6">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-3xl bg-slate-200" />
              <div className="h-6 w-3/4 rounded-full bg-slate-200" />
              <div className="mt-4 h-4 w-1/2 rounded-full bg-slate-200" />
              <div className="mt-10 flex gap-3">
                <div className="h-11 w-28 rounded-3xl bg-slate-200" />
                <div className="h-11 w-28 rounded-3xl bg-slate-200" />
              </div>
            </div>
          ))}
        </div>
      ) : certificates.length === 0 ? (
        <div className="rounded-4xl border border-slate-200 bg-slate-50 p-12 text-center shadow-sm shadow-slate-200/30">
          <p className="text-xl font-semibold text-slate-950">Aucun certificat disponible</p>
          <p className="mt-2 text-sm text-slate-600">Vous n’avez pas encore obtenu de certificat. Revenez plus tard après avoir suivi une formation.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {certificates.map((certificate) => (
            <div key={certificate.certificate_id || certificate.certificate_number} className="overflow-hidden rounded-4xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/40">
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-orange-500 text-white shadow-lg shadow-orange-500/20">
                  <Award size={28} />
                </div>
                <span className="rounded-full bg-emerald-100 px-4 py-2 text-xs font-semibold text-emerald-700">Émis</span>
              </div>

              <div className="mt-6 space-y-3">
                <h2 className="text-xl font-semibold text-slate-950">{certificate.formation_title || certificate.formation || 'Certificat'}</h2>
                <p className="text-sm text-slate-500">N° {certificate.certificate_number || '-'}</p>
                <p className="text-sm text-slate-500">Délivré le {formatDate(certificate.issue_date)}</p>
                <p className="text-sm text-slate-500">Session : {certificate.session_name || '-'}</p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => handleView(certificate)}
                  className="inline-flex items-center gap-2 rounded-[1.75rem] bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <Eye size={16} /> Voir
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const pdfUrl = getCertificatePdfUrl(certificate.pdf_url || certificate.pdfUrl);
                    if (pdfUrl) {
                      window.open(pdfUrl, '_blank', 'noopener,noreferrer');
                      return;
                    }
                    toast.error('PDF indisponible');
                  }}
                  className="inline-flex items-center gap-2 rounded-[1.75rem] border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50"
                >
                  <FileText size={16} /> PDF
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
