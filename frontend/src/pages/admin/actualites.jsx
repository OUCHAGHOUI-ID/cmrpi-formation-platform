import { useEffect, useMemo, useState } from 'react';
import { Edit3, Loader2, Trash2, Plus, X, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminHeader from './components/AdminHeader';
import useActualites from '../../hooks/useActualites';
import api from '../../services/api';

function formatDate(value) {
  if (!value) return ['-','-'];
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return ['-','-'];
  const dateStr = date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const timeStr = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return [dateStr, timeStr];
}

function truncate(text, length = 80) {
  if (!text) return '';
  return text.length > length ? `${text.slice(0, length)}...` : text;
}

function StatusBadge({ status }) {
  const map = {
    Publié: { label: 'Publié', className: 'bg-emerald-100 text-emerald-700' },
    Brouillon: { label: 'Brouillon', className: 'bg-slate-100 text-slate-700' },
  };
  const key = (status || '').toString();
  const item = map[key] || { label: status || 'Inconnu', className: 'bg-slate-100 text-slate-700' };
  return <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${item.className}`}>{item.label}</span>;
}

function CreateEditModal({ isOpen, onClose, onSubmit, isSaving, initial }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [image, setImage] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [publishedAt, setPublishedAt] = useState('');
  const [status, setStatus] = useState('Brouillon');

  useEffect(() => {
    if (!isOpen) {
      setTitle(''); setDescription(''); setContent(''); setImage(''); setImageFile(null); setPublishedAt(''); setStatus('Brouillon');
      setPreviewUrl(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (initial) {
      setTitle(initial.title || '');
      setDescription(initial.description || '');
      setContent(initial.content || '');
      setImage(initial.image || '');
      setImageFile(null);
      setPreviewUrl(initial.image || null);
      setStatus(initial.status || 'Brouillon');
      if (initial.published_at) {
        const d = new Date(initial.published_at);
        const tzOffset = d.getTimezoneOffset() * 60000;
        setPublishedAt(new Date(d - tzOffset).toISOString().slice(0,16));
      }
    }
  }, [initial]);

  useEffect(() => {
    let objectUrl = null;
    if (imageFile) {
      objectUrl = URL.createObjectURL(imageFile);
      setPreviewUrl(objectUrl);
    }

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [imageFile]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-2xl rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.16)]">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">{initial ? 'Modifier l\'actualité' : 'Créer une actualité'}</p>
            <h2 className="text-2xl font-semibold text-slate-950">{initial ? initial.title || 'Modifier' : 'Nouvelle actualité'}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white p-2 text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6">
          <div className="max-h-[70vh] overflow-auto pr-2">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">Titre</label>
                <input value={title} onChange={(e)=>setTitle(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">Description</label>
                <input value={description} onChange={(e)=>setDescription(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-semibold text-slate-700">Contenu</label>
                <textarea value={content} onChange={(e)=>setContent(e.target.value)} rows={10} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Image (téléverser depuis l'ordinateur)</label>
                <div className="mt-2 flex items-center gap-3">
                  <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp" onChange={(e)=>{ const f = e.target.files?.[0] || null; setImageFile(f); }} />
                  {previewUrl ? <img alt="preview" src={previewUrl} className="h-12 w-12 rounded-md object-cover" /> : null}
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Date de publication</label>
                <input type="datetime-local" value={publishedAt} onChange={(e)=>setPublishedAt(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Statut</label>
                <select value={status} onChange={(e)=>setStatus(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none">
                  <option>Brouillon</option>
                  <option>Publié</option>
                </select>
              </div>
            </div>
          </div>

            <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Annuler</button>
            <button type="button" onClick={()=>onSubmit({ title, description, content, image, imageFile, published_at: publishedAt || null, status })} disabled={isSaving} className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">
              {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />} {initial ? 'Enregistrer' : 'Créer'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DeleteDialog({ isOpen, onClose, onConfirm, isDeleting }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-md rounded-4xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-rose-600">Supprimer</p>
          <h2 className="text-2xl font-semibold text-slate-950">Supprimer l'actualité</h2>
          <p className="text-sm leading-6 text-slate-600">Voulez-vous vraiment supprimer cette actualité ?</p>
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

export default function ActualitesPage() {
  const { actualites, loading, error, createActualite, updateActualite, deleteActualite, refresh } = useActualites();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [selected, setSelected] = useState(null);

  const stats = useMemo(() => ({ total: actualites.length }), [actualites]);

  const handleOpenCreate = () => { setSelected(null); setIsModalOpen(true); };
  const handleEdit = (a) => { setSelected(a); setIsModalOpen(true); };

  const handleSubmit = async (payload) => {
    try {
      if (!payload.title || !payload.content) return toast.error('Titre et contenu requis');
      // On create, require an uploaded file
      if (!selected && !payload.imageFile) return toast.error("Veuillez téléverser une image pour l'actualité.");

      if (selected && selected.actualite_id) {
        await updateActualite(selected.actualite_id, payload);
        toast.success('Actualité modifiée avec succès.');
      } else {
        await createActualite(payload);
        toast.success('Actualité créée avec succès.');
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || "Erreur lors de l'opération");
    }
  };

  const handleDelete = (id) => setDeleteId(id);

  const confirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await deleteActualite(deleteId);
      toast.success('Actualité supprimée avec succès.');
      setDeleteId(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Erreur lors de la suppression');
    } finally { setIsDeleting(false); }
  };

  useEffect(() => { refresh(); }, [refresh]);

  return (
    <div className="space-y-6">
      <AdminHeader />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold text-slate-950">Gestion des actualités</h1>
          <p className="text-sm text-slate-500">{stats.total} actualité{stats.total>1?'s':''}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input placeholder="Rechercher..." className="w-full min-w-[220px] rounded-[1.75rem] border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-900 outline-none" onChange={()=>{ refresh(); }} />
          </div>
          <button type="button" onClick={handleOpenCreate} className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
            <Plus className="mr-2 h-4 w-4" /> + Créer une actualité
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-4xl border border-slate-200 bg-white p-6 shadow-sm">
        {error ? <div className="mb-6 rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div> : null}

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex animate-pulse items-center gap-4 rounded-3xl bg-slate-100 px-4 py-5">
                <div className="h-12 w-12 rounded-2xl bg-slate-200" />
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
        ) : actualites.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-600">Aucune actualité disponible</div>
        ) : (
          <div className="space-y-3">
            <div className="hidden md:grid grid-cols-6 gap-4 text-xs uppercase tracking-[0.24em] text-slate-500 px-6 py-4 bg-slate-50 rounded-t-3xl border-b border-slate-200">
              <div>Image</div>
              <div>Titre</div>
              <div>Description</div>
              <div>Date</div>
              <div>Statut</div>
              <div className="text-right">Actions</div>
            </div>

            {actualites.map((a) => (
              <div key={a.actualite_id} className="flex flex-col gap-3 rounded-3xl bg-white px-4 py-4 shadow-sm md:shadow-none md:hover:shadow-md md:flex-row md:items-center md:justify-between md:px-6 md:py-5">
                <div className="flex items-center gap-4 md:flex-1 md:grid md:grid-cols-6 md:items-center">
                  <div className="flex items-center gap-3 md:col-span-1">
                    <div className="h-12 w-12 overflow-hidden rounded-2xl bg-slate-100">
                      {a.image ? (
                        <img
                          src={a.image}
                          alt={a.title}
                          title={a.image}
                          onError={(e) => {
                            console.warn('Image failed to load:', a.image);
                            e.currentTarget.src = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='120'><rect width='100%' height='100%' fill='%23e2e8f0'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%23707e8a' font-size='14'>No image</text></svg>";
                          }}
                          className="h-full w-full object-cover"
                        />
                      ) : null}
                    </div>
                  </div>

                  <div className="md:col-span-1 font-medium text-slate-900">{a.title}</div>

                  <div className="md:col-span-2 text-sm text-slate-600">{truncate(a.description, 120)}</div>

                  <div className="md:col-span-1 text-sm text-slate-500">{(() => { const [d,t]=formatDate(a.published_at); return (<><div>{d}</div><div className="mt-1 text-xs">{t}</div></>); })()}</div>

                  <div className="md:col-span-1"><StatusBadge status={a.status} /></div>
                </div>

                <div className="flex items-center gap-2 justify-end">
                  <button title="Modifier" onClick={()=>handleEdit(a)} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:shadow">
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button title="Supprimer" onClick={()=>handleDelete(a.actualite_id)} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-rose-600 shadow-sm transition hover:shadow">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <CreateEditModal isOpen={isModalOpen} onClose={()=>{setIsModalOpen(false); setSelected(null);}} onSubmit={handleSubmit} isSaving={false} initial={selected} />
      <DeleteDialog isOpen={!!deleteId} onClose={()=>setDeleteId(null)} onConfirm={confirmDelete} isDeleting={isDeleting} />
    </div>
  );
}
