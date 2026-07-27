import { useEffect, useMemo, useState } from 'react';
import { Edit3, Loader2, Trash2, Plus, X, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminHeader from './components/AdminHeader';
import useNotifications from '../../hooks/useNotifications';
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
    envoye: { label: 'Envoyée', className: 'bg-emerald-100 text-emerald-700' },
    envoyee: { label: 'Envoyée', className: 'bg-emerald-100 text-emerald-700' },
    programme: { label: 'Programmé', className: 'bg-amber-100 text-amber-700' },
    brouillon: { label: 'Brouillon', className: 'bg-slate-100 text-slate-700' },
  };
  const key = (status || '').toString().toLowerCase();
  const item = map[key] || { label: status || 'Inconnu', className: 'bg-slate-100 text-slate-700' };
  return <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${item.className}`}>{item.label}</span>;
}

function CreateEditModal({ isOpen, onClose, onSubmit, isSaving, users, initial }) {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [recipient, setRecipient] = useState('all');
  const [date, setDate] = useState('');
  const [status, setStatus] = useState('envoye');

  useEffect(() => {
    if (!isOpen) {
      setTitle(''); setMessage(''); setRecipient('all'); setDate(''); setStatus('envoye');
    }
  }, [isOpen]);

  useEffect(() => {
    if (initial) {
      setTitle(initial.title || '');
      setMessage(initial.message || '');
      setRecipient(initial.user?.user_id || initial.user?.id || 'all');
      setStatus(initial.status || 'envoye');
      if (initial.createdAt) {
        const d = new Date(initial.createdAt);
        const tzOffset = d.getTimezoneOffset() * 60000;
        setDate(new Date(d - tzOffset).toISOString().slice(0,16));
      }
    }
  }, [initial]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div className="w-full max-w-2xl rounded-[24px] border border-slate-200 bg-white p-6 shadow-[0_20px_70px_rgba(15,23,42,0.16)]">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">{initial ? 'Modifier la notification' : 'Créer une notification'}</p>
            <h2 className="text-2xl font-semibold text-slate-950">{initial ? initial.title || 'Modifier' : 'Nouvelle notification'}</h2>
          </div>
          <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white p-2 text-slate-600">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-slate-700">Titre</label>
            <input value={title} onChange={(e)=>setTitle(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
          </div>

          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-semibold text-slate-700">Message</label>
            <textarea value={message} onChange={(e)=>setMessage(e.target.value)} rows={4} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Destinataire</label>
            <select value={recipient} onChange={(e)=>setRecipient(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none">
              <option value="all">Tous les utilisateurs</option>
              {users.map((u) => (
                <option key={u.user_id || u.id} value={u.user_id || u.id}>{`${u.first_name || ''} ${u.last_name || ''} (${u.email||''})`}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Statut</label>
            <select value={status} onChange={(e)=>setStatus(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none">
              <option value="envoye">Envoyée</option>
              <option value="programme">Programmée</option>
              <option value="brouillon">Brouillon</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">Date d'envoi</label>
            <input type="datetime-local" value={date} onChange={(e)=>setDate(e.target.value)} className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none" />
          </div>

          <div className="md:col-span-2 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={onClose} className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700">Annuler</button>
            <button type="button" onClick={()=>onSubmit({ title, message, user_id: recipient === 'all' ? 0 : Number(recipient), status, created_at: date || undefined })} disabled={isSaving} className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white">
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
          <h2 className="text-2xl font-semibold text-slate-950">Supprimer la notification</h2>
          <p className="text-sm leading-6 text-slate-600">Voulez-vous vraiment supprimer cette notification ?</p>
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

export default function NotificationsPage() {
  const { notifications, loading, error, createNotification, updateNotification, deleteNotification, refresh } = useNotifications();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [selected, setSelected] = useState(null);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/users');
        const data = res.data?.data || res.data || [];
        setUsers(Array.isArray(data) ? data : []);
      } catch (err) {
        // ignore
      }
    })();
  }, []);

  const stats = useMemo(() => {
    const total = notifications.length;
    const read = notifications.filter((n) => n.isRead).length;
    const unread = total - read;
    return { total, read, unread };
  }, [notifications]);

  const handleOpenCreate = () => {
    setSelected(null);
    setIsModalOpen(true);
  };

  const handleEdit = (n) => {
    setSelected(n);
    setIsModalOpen(true);
  };

  const handleSubmit = async (payload) => {
    try {
      if (!payload.title || !payload.message) return toast.error('Tous les champs sont requis.');
      if (selected && selected.id) {
        await updateNotification(selected.id, payload);
        toast.success('Notification modifiée');
      } else {
        if (payload.user_id === 0) {
          // broadcast: create per user
          if (!users.length) return toast.error('Aucun utilisateur disponible');
          await Promise.all(users.map((u) => createNotification({ ...payload, user_id: u.user_id || u.id })));
          toast.success('Notifications envoyées à tous les utilisateurs');
        } else {
          await createNotification(payload);
          toast.success('Notification créée');
        }
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || (selected ? 'Erreur lors de la modification' : 'Erreur lors de la création'));
    }
  };

  const handleDelete = (id) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    setIsDeleting(true);
    try {
      await deleteNotification(deleteId);
      toast.success('Notification supprimée avec succès');
      setDeleteId(null);
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Erreur lors de la suppression');
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  return (
    <div className="space-y-6">
      <AdminHeader />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold text-slate-950">Gestion des notifications</h1>
          <p className="text-sm text-slate-500">{stats.total} notification{stats.total>1?'s':''}</p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input placeholder="Rechercher..." className="w-full min-w-[220px] rounded-[1.75rem] border border-slate-200 bg-slate-50 py-3 pl-12 pr-4 text-sm text-slate-900 outline-none" onChange={(e)=>{ const q=e.target.value.toLowerCase(); /* client filter */ refresh(); }} />
          </div>
          <button type="button" onClick={handleOpenCreate} className="inline-flex items-center justify-center rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
            <Plus className="mr-2 h-4 w-4" /> + Créer une notification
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
        ) : notifications.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-600">Aucune notification disponible</div>
        ) : (
          <div className="space-y-3">
            {/* table header */}
            <div className="hidden md:grid grid-cols-6 gap-4 text-xs uppercase tracking-[0.24em] text-slate-500 px-6 py-4 bg-slate-50 rounded-t-3xl border-b border-slate-200">
              <div>Destinataire</div>
              <div>Titre</div>
              <div>Message</div>
              <div>Date</div>
              <div>Statut</div>
              <div className="text-right">Actions</div>
            </div>

            {notifications.map((n) => (
              <div key={n.id} className="flex flex-col gap-3 rounded-3xl bg-white px-4 py-4 shadow-sm md:shadow-none md:hover:shadow-md md:flex-row md:items-center md:justify-between md:px-6 md:py-5">
                <div className="flex items-center gap-4 md:flex-1 md:grid md:grid-cols-6 md:items-center">
                  <div className="flex items-center gap-3 md:col-span-1">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-800">{((n.user && ((((n.user.first_name||'')[0]) || '') + ((n.user.last_name||'')[0] || ''))) || 'NA').toString().toUpperCase()}</div>
                    <div className="hidden md:block">
                      <div className="font-medium text-slate-900">{n.user ? `${n.user.first_name || ''} ${n.user.last_name || ''}`.trim() : 'Tous les utilisateurs'}</div>
                      <div className="text-xs text-slate-500">{n.user?.email || ''}</div>
                    </div>
                  </div>

                  <div className="md:col-span-1 font-medium text-slate-900">{n.title}</div>

                  <div className="md:col-span-2 text-sm text-slate-600">{truncate(n.message, 80)}</div>

                  <div className="md:col-span-1 text-sm text-slate-500">{(() => { const [d,t]=formatDate(n.createdAt); return (<><div>{d}</div><div className="mt-1 text-xs">{t}</div></>); })()}</div>

                  <div className="md:col-span-1"><StatusBadge status={n.status || (n.isRead ? 'envoye' : 'brouillon')} /></div>
                </div>

                <div className="flex items-center gap-2 justify-end">
                  <button title="Modifier" onClick={()=>handleEdit(n)} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:shadow">
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button title="Supprimer" onClick={()=>handleDelete(n.id)} className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-rose-600 shadow-sm transition hover:shadow">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <CreateEditModal isOpen={isModalOpen} onClose={()=>{setIsModalOpen(false); setSelected(null);}} onSubmit={handleSubmit} isSaving={false} users={users} initial={selected} />
      <DeleteDialog isOpen={!!deleteId} onClose={()=>setDeleteId(null)} onConfirm={confirmDelete} isDeleting={isDeleting} />
    </div>
  );
}
