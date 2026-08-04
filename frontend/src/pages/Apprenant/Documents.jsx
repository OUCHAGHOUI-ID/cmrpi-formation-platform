import { useEffect, useMemo, useState } from 'react';
import { FileDown, FileText, RefreshCcw, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { getDocuments } from '../../services/document.service';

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

function formatFileSize(value) {
  if (value == null || value === '') return '-';
  const size = Number(value);
  if (Number.isNaN(size)) return '-';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function getTypeStyles(type = '') {
  const normalized = String(type || '').toLowerCase();
  if (normalized.includes('pdf')) return { label: 'PDF', className: 'bg-rose-100 text-rose-700' };
  if (normalized.includes('zip') || normalized.includes('rar')) return { label: 'ZIP', className: 'bg-sky-100 text-sky-700' };
  if (normalized.includes('doc')) return { label: 'DOCX', className: 'bg-blue-100 text-blue-700' };
  if (normalized.includes('ppt')) return { label: 'PPT', className: 'bg-amber-100 text-amber-700' };
  if (normalized.includes('xls') || normalized.includes('xlsx')) return { label: 'XLSX', className: 'bg-emerald-100 text-emerald-700' };
  if (normalized.includes('png') || normalized.includes('jpg') || normalized.includes('jpeg')) return { label: 'IMAGE', className: 'bg-sky-100 text-sky-700' };
  return { label: (type || 'FICHIER').toUpperCase(), className: 'bg-slate-100 text-slate-700' };
}

function DocumentsApprenant() {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    setIsLoading(true);
    setError('');

    try {
      const data = await getDocuments();
      setDocuments(Array.isArray(data) ? data : []);
    } catch (err) {
      const message = err?.response?.data?.message || err?.message || 'Impossible de charger vos documents.';
      setError(message);
      toast.error(message);
      setDocuments([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return documents;
    return documents.filter((item) => (
      (item.title || '').toLowerCase().includes(query) ||
      (item.formation || '').toLowerCase().includes(query) ||
      (item.fileType || '').toLowerCase().includes(query)
    ));
  }, [documents, search]);

  const handleDownload = (document) => {
    if (document.fileUrl) {
      window.open(document.fileUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    toast.error('Aucun fichier disponible.');
  };

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Documents</p>
          <h1 className="text-5xl font-semibold text-slate-950">Mes Documents</h1>
        </div>
        <p className="max-w-2xl text-base text-slate-600">Documents pédagogiques de vos formations</p>
      </div>

      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="w-full max-w-md">
          <label htmlFor="search" className="sr-only">Rechercher</label>
          <div className="relative flex-1 rounded-3xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm shadow-slate-200/40">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              id="search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Rechercher par titre, formation ou type..."
              className="w-full bg-transparent pl-11 text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={fetchDocuments}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-sm transition hover:bg-slate-50"
        >
          <RefreshCcw size={18} /> Rafraîchir
        </button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">Documents disponibles</p>
          <p className="text-3xl font-semibold text-slate-950">{documents.length}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-4xl border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/30">
        {error ? (
          <div className="mb-6 rounded-[1.75rem] border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="animate-pulse rounded-[1.75rem] bg-slate-100 p-6">
                <div className="mb-4 h-6 w-1/3 rounded-full bg-slate-200" />
                <div className="grid gap-4 text-sm md:grid-cols-[2fr_1fr_1fr]">
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                  <div className="h-4 rounded-full bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="rounded-4xl border border-slate-200 bg-slate-50 p-12 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100 text-3xl text-slate-500">
              <FileText size={32} />
            </div>
            <h2 className="mt-6 text-2xl font-semibold text-slate-950">Aucun document trouvé</h2>
            <p className="mt-3 text-sm text-slate-600">Aucun document ne correspond à votre recherche ou aucun document n’a été partagé avec vous.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Document</th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Formation</th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Type</th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Date</th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filteredDocuments.map((document) => (
                  <tr key={document.id || document.documentId} className="hover:bg-slate-50">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">{document.title}</div>
                          <div className="mt-1 text-xs text-slate-500">{document.fileName || document.fileType || '-'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-slate-700">{document.formation || '-'}</td>
                    <td className="px-4 py-4 text-slate-700">{document.fileType || 'FICHIER'}</td>
                    <td className="px-4 py-4 text-slate-700">{formatDate(document.createdAt)}</td>
                    <td className="px-4 py-4">
                      <button
                        type="button"
                        onClick={() => handleDownload(document)}
                        className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-slate-950/10 transition hover:bg-slate-900"
                      >
                        <FileDown className="h-4 w-4" /> Télécharger
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default DocumentsApprenant;
