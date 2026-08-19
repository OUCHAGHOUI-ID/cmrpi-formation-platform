import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Eye,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import AdminHeader from './components/AdminHeader';

const statusMap = {
  actif: { label: 'Actif', className: 'bg-emerald-100 text-emerald-700' },
  inactif: { label: 'Inactif', className: 'bg-rose-100 text-rose-700' },
  pending: { label: 'En attente', className: 'bg-orange-100 text-orange-700' },
  en_attente: { label: 'En attente', className: 'bg-orange-100 text-orange-700' },
  en_attente_admin: { label: 'En attente', className: 'bg-orange-100 text-orange-700' },
};

const roleMap = {
  administrateur: { label: 'Administrateur', className: 'bg-slate-100 text-slate-800' },
  admin: { label: 'Administrateur', className: 'bg-slate-100 text-slate-800' },
  formateur: { label: 'Formateur', className: 'bg-sky-100 text-sky-700' },
  participant: { label: 'Participant', className: 'bg-indigo-100 text-indigo-700' },
  apperenant: { label: 'Participant', className: 'bg-indigo-100 text-indigo-700' },
};

const createUserSchema = yup.object({
  first_name: yup.string().trim().required('Le prénom est requis.'),
  last_name: yup.string().trim().required('Le nom est requis.'),
  email: yup.string().trim().email('Email invalide.').required('L’email est requis.'),
  phone: yup.string().trim().required('Le téléphone est requis.'),
  password: yup.string().trim().required('Le mot de passe est requis.').min(6, '6 caractères minimum.'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password'), null], 'Les mots de passe ne correspondent pas.')
    .required('La confirmation est requise.'),
  role: yup.string().trim().required('Le rôle est requis.'),
  status: yup.string().trim().required('Le statut est requis.'),
  address: yup.string().trim().required('L’adresse est requise.'),
  photo_url: yup.string().trim().url('URL invalide').notRequired(),
});

const updateUserSchema = yup.object({
  first_name: yup.string().trim().required('Le prénom est requis.'),
  last_name: yup.string().trim().required('Le nom est requis.'),
  email: yup.string().trim().email('Email invalide.').required('L’email est requis.'),
  phone: yup
    .string()
    .trim()
    .required('Le téléphone est requis.')
    .matches(/^[0-9+\s.-]{6,25}$/, 'Téléphone invalide.'),
  password: yup.string().trim().notRequired(),
  confirmPassword: yup.string().when('password', {
    is: (value) => value?.length,
    then: (schema) =>
      schema
        .oneOf([yup.ref('password'), null], 'Les mots de passe ne correspondent pas.')
        .required('La confirmation est requise.'),
    otherwise: (schema) => schema.notRequired(),
  }),
  role: yup.string().trim().required('Le rôle est requis.'),
  status: yup.string().trim().required('Le statut est requis.'),
  address: yup.string().trim().required('L’adresse est requise.'),
});

function getFullName(user) {
  return [user.first_name, user.last_name].filter(Boolean).join(' ');
}

function getStatus(user) {
  const rawStatus = (user.status || user.statut || '').toString().toLowerCase();
  return statusMap[rawStatus] || { label: user.status || 'Inconnu', className: 'bg-slate-100 text-slate-700' };
}

function getRole(user) {
  const rawRole = (user.role || user.role_name || '').toString().toLowerCase();
  return roleMap[rawRole] || { label: rawRole ? user.role || user.role_name : 'Utilisateur', className: 'bg-slate-100 text-slate-700' };
}

function formatDate(value) {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');
  const [error, setError] = useState('');
  const [viewOpen, setViewOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [details, setDetails] = useState(null);

  const addForm = useForm({
    resolver: yupResolver(createUserSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      role: 'Apprenant',
      status: 'actif',
      address: '',
      photo_url: '',
    },
  });

  const editForm = useForm({
    resolver: yupResolver(updateUserSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      role: 'Apprenant',
      status: 'actif',
      address: '',
    },
  });

  const perPage = 8;

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter((user) => {
      const fullName = getFullName(user).toLowerCase();
      return (
        fullName.includes(query) ||
        (user.email || '').toLowerCase().includes(query) ||
        (user.phone || '').toLowerCase().includes(query)
      );
    });
  }, [search, users]);

  const sortedUsers = useMemo(() => {
    return [...filteredUsers].sort((a, b) => {
      const aValue = String(a[sortBy] || '').toLowerCase();
      const bValue = String(b[sortBy] || '').toLowerCase();
      if (aValue < bValue) return sortDir === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [filteredUsers, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / perPage));

  const stats = useMemo(() => {
    const total = users.length;
    const actifs = users.filter((user) => (user.status || user.statut || '').toString().toLowerCase() === 'actif').length;
    const inactifs = users.filter((user) => (user.status || user.statut || '').toString().toLowerCase() === 'inactif').length;

    return { total, actifs, inactifs };
  }, [users]);

  const pageUsers = useMemo(() => {
    const start = (page - 1) * perPage;
    return sortedUsers.slice(start, start + perPage);
  }, [page, perPage, sortedUsers]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    setLoading(true);
    setError('');
    try {
      const response = await api.get('/users');
      const data = response.data?.data || response.data;
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Impossible de charger les utilisateurs.');
    } finally {
      setLoading(false);
    }
  }

  async function fetchUserDetails(id) {
    setViewLoading(true);
    setDetails(null);
    try {
      const response = await api.get(`/users/${id}`);
      const data = response.data?.data || response.data;
      setDetails(data || null);
      setViewOpen(true);
    } catch (err) {
      toast.error(err.message || 'Impossible de charger les détails.');
    } finally {
      setViewLoading(false);
    }
  }

  function handleSort(column) {
    if (sortBy === column) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      return;
    }
    setSortBy(column);
    setSortDir('asc');
  }

  function handleOpenView(user) {
    setSelectedUser(user);
    fetchUserDetails(user.user_id || user.id || user._id);
  }

  async function handleAdd(values) {
    setActionLoading(true);
    try {
      const payload = {
        first_name: values.first_name,
        last_name: values.last_name,
        email: values.email,
        phone: values.phone,
        password: values.password,
        role: values.role,
        status: values.status,
        address: values.address,
        photo: values.photo_url || undefined,
      };
      await api.post('/users', payload);
      toast.success('Utilisateur créé avec succès.');
      setIsAddOpen(false);
      addForm.reset();
      fetchUsers();
    } catch (err) {
      toast.error(err.message || 'Erreur lors de la création.');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleOpenEdit(user) {
    setIsEditOpen(true);
    setSelectedUser(user);
    try {
      const response = await api.get(`/users/${user.user_id || user.id || user._id}`);
      const data = response.data?.data || response.data;
      editForm.reset({
        first_name: data.first_name || '',
        last_name: data.last_name || '',
        email: data.email || '',
        phone: data.phone || '',
        password: '',
        confirmPassword: '',
        role: data.role || data.role_name || 'Apprenant',
        status: data.status || data.statut || 'actif',
        address: data.address || '',
      });
    } catch (err) {
      setIsEditOpen(false);
      toast.error(err.message || 'Impossible de charger l’utilisateur.');
    }
  }

  async function handleEdit(values) {
    if (!selectedUser) {
      toast.error('Aucun utilisateur sélectionné.');
      return;
    }

    setActionLoading(true);

    try {
      const payload = {
        first_name: values.first_name,
        last_name: values.last_name,
        email: values.email,
        phone: values.phone,
        ...(values.password ? { password: values.password } : {}),
        role: values.role,
        status: values.status,
        address: values.address,
      };

      const response = await api.put(`/users/${selectedUser.user_id || selectedUser.id || selectedUser._id}`, payload);
      if (!response || response.status < 200 || response.status >= 300) {
        throw new Error('Erreur lors de la mise à jour.');
      }

      toast.success('Utilisateur modifié avec succès.');
      setIsEditOpen(false);
      await fetchUsers();
    } catch (err) {
      toast.error(err?.message || 'Erreur lors de la mise à jour.');
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDelete() {
    if (!deleteUserId) return;
    setActionLoading(true);
    try {
      await api.delete(`/users/${deleteUserId}`);
      toast.success('Utilisateur supprimé avec succès.');
      setDeleteUserId(null);
      fetchUsers();
    } catch (err) {
      toast.error(err.message || 'Erreur lors de la suppression.');
    } finally {
      setActionLoading(false);
    }
  }

  const tableHeaders = [
    { label: 'Nom complet', key: 'last_name' },
    { label: 'Email', key: 'email' },
    { label: 'Téléphone', key: 'phone' },
    { label: 'Rôle', key: 'role' },
    { label: 'Statut', key: 'status' },
    { label: 'Créé le', key: 'created_at' },
  ];

  const statCards = [
    {
      label: 'Total utilisateurs',
      value: stats.total,
      icon: Users,
      className: 'bg-gradient-to-br from-blue-900 to-blue-700 text-white',
      accent: 'bg-blue-50 text-blue-700',
    },
    {
      label: 'Utilisateurs actifs',
      value: stats.actifs,
      icon: UserCheck,
      className: 'bg-gradient-to-br from-emerald-600 to-emerald-500 text-white',
      accent: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Utilisateurs inactifs',
      value: stats.inactifs,
      icon: UserX,
      className: 'bg-gradient-to-br from-rose-600 to-rose-500 text-white',
      accent: 'bg-rose-50 text-rose-700',
    },
  ];

  return (
    <div className="space-y-6">
      

      <section className="rounded-[2rem] border border-slate-200/80 bg-gradient-to-r from-slate-950 via-blue-950 to-slate-900 p-8 text-white shadow-[0_40px_120px_-80px_rgba(15,23,42,0.8)]">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-orange-300">Espace administrateur</p>
            <h1 className="text-4xl font-semibold sm:text-5xl">Gestion des utilisateurs</h1>
            <p className="max-w-2xl text-sm leading-7 text-slate-300">Suivez les comptes, filtrez les profils et gérez les accès avec une interface claire et moderne.</p>
          </div>
          <div className="inline-flex items-center rounded-[1.75rem] bg-white/10 px-5 py-4 text-sm font-semibold text-white shadow-lg backdrop-blur-sm">
            <span className="mr-2 inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            Système actif
          </div>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-3">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <article key={card.label} className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-center justify-between gap-4">
                <div className={`rounded-3xl p-3 shadow-lg ${card.className}`}>
                  <Icon size={20} />
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.25em] ${card.accent}`}>{card.label}</span>
              </div>
              <p className="mt-6 text-sm uppercase tracking-[0.2em] text-slate-500">{card.label}</p>
              <p className="mt-3 text-3xl font-semibold text-slate-950">{card.value}</p>
            </article>
          );
        })}
      </div>

      <section className="rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-orange-500">Utilisateurs</p>
            <h1 className="mt-3 text-4xl font-semibold text-slate-950">Gestion des utilisateurs de la plateforme</h1>
            <p className="mt-2 text-sm leading-6 text-slate-500">{users.length} utilisateurs enregistrés</p>
          </div>
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="inline-flex items-center gap-2 rounded-3xl bg-blue-900 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-950/10 transition hover:bg-blue-800"
          >
            <Plus size={18} />
            Ajouter un utilisateur
          </button>
        </div>

        <div className="rounded-[2rem] border border-slate-200/80 bg-slate-50 p-4 shadow-sm">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full max-w-2xl">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Rechercher un utilisateur..."
                className="w-full rounded-[1.75rem] border border-slate-200 bg-white py-4 pl-12 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => fetchUsers()}
                className="inline-flex h-12 items-center justify-center rounded-3xl border border-slate-200 bg-white px-4 text-slate-700 transition hover:bg-slate-100"
                disabled={loading}
              >
                <RefreshCw size={18} />
              </button>
              <button
                type="button"
                className="inline-flex h-12 items-center justify-center rounded-3xl border border-slate-200 bg-white px-4 text-slate-700 transition hover:bg-slate-100"
              >
                <AlertTriangle size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-sm">
          {loading ? (
            <div className="space-y-6 p-6">
              <div className="grid gap-4 md:grid-cols-3">
                {[...Array(3)].map((_, index) => (
                  <div key={index} className="h-32 rounded-[1.75rem] bg-slate-100 p-4 animate-pulse" />
                ))}
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full border-separate border-spacing-y-3">
                  <thead>
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Utilisateur</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Téléphone</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Rôle</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Statut</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Créé le</th>
                      <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...Array(4)].map((_, index) => (
                      <tr key={index} className="animate-pulse border-t border-slate-200/80">
                        {Array.from({ length: 7 }).map((_, cellIndex) => (
                          <td key={cellIndex} className="h-12 px-6 py-4"><div className="h-4 w-full rounded-full bg-slate-100" /></td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : error ? (
            <div className="p-8 text-center text-slate-700">
              <p className="mb-4 text-lg font-semibold">Impossible de charger les utilisateurs</p>
              <p className="mb-6 text-sm text-slate-500">{error}</p>
              <button
                type="button"
                onClick={fetchUsers}
                className="inline-flex items-center gap-2 rounded-3xl bg-blue-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                Réessayer
              </button>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-8 text-center text-slate-700">
              <p className="mb-3 text-xl font-semibold">Aucun utilisateur trouvé</p>
              <p className="mb-6 text-sm text-slate-500">Essayez de modifier vos critères de recherche ou ajoutez un utilisateur.</p>
              <button
                type="button"
                onClick={() => setIsAddOpen(true)}
                className="inline-flex items-center gap-2 rounded-3xl bg-blue-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                <Plus size={18} /> Ajouter un utilisateur
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-y-3">
                <thead>
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Avatar</th>
                    {tableHeaders.map((header) => (
                      <th key={header.key} scope="col" className="cursor-pointer px-6 py-4 text-left text-xs font-semibold uppercase tracking-[0.2em] text-slate-500" onClick={() => handleSort(header.key)}>
                        <div className="flex items-center gap-2">
                          {header.label}
                          {sortBy === header.key ? (
                            sortDir === 'asc' ? <ArrowUp size={14} /> : <ArrowDown size={14} />
                          ) : null}
                        </div>
                      </th>
                    ))}
                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pageUsers.map((user, userIndex) => {
                    const roleInfo = getRole(user);
                    const statusInfo = getStatus(user);
                    const fullName = getFullName(user);
                    const createdAt = formatDate(user.created_at || user.createdAt);
                    const avatarLabel = fullName ? fullName.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() : 'U';

                    return (
                      <tr key={`${user.user_id || user.id || user._id || user.email || 'user'}-${userIndex}`} className="border-t border-slate-200/80 transition hover:bg-slate-50">
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="inline-flex h-11 w-11 items-center justify-center rounded-3xl bg-slate-100 text-sm font-semibold text-slate-800">
                            {avatarLabel}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-slate-950">{fullName || '–'}</p>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{user.email || '–'}</td>
                        <td className="px-6 py-4 text-slate-600">{user.phone || '–'}</td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${roleInfo.className}`}>{roleInfo.label}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusInfo.className}`}>{statusInfo.label}</span>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{createdAt}</td>
                        <td className="px-6 py-4 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleOpenView(user)}
                              className="inline-flex h-11 w-11 items-center justify-center rounded-3xl border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                              aria-label="Voir"
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(user)}
                              className="inline-flex h-11 w-11 items-center justify-center rounded-3xl border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                              aria-label="Modifier"
                            >
                              <Edit3 size={16} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteUserId(user.user_id || user.id || user._id)}
                              className="inline-flex h-11 w-11 items-center justify-center rounded-3xl border border-slate-200 bg-white text-rose-600 transition hover:border-rose-300 hover:bg-rose-50"
                              aria-label="Supprimer"
                            >
                              <Trash2 size={16} />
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

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">Affichage de {pageUsers.length} sur {filteredUsers.length} utilisateur(s)</p>
          <div className="inline-flex items-center gap-2 rounded-3xl bg-slate-50 p-2 shadow-sm">
            <button
              type="button"
              onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
              disabled={page === 1}
              className="inline-flex h-10 w-10 items-center justify-center rounded-3xl bg-white text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft size={18} />
            </button>
            {Array.from({ length: totalPages }).map((_, index) => {
              const pageNumber = index + 1;
              return (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => setPage(pageNumber)}
                  className={`h-10 min-w-[2.5rem] rounded-3xl px-3 text-sm font-semibold transition ${page === pageNumber ? 'bg-blue-900 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'}`}
                >
                  {pageNumber}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={page === totalPages}
              className="inline-flex h-10 w-10 items-center justify-center rounded-3xl bg-white text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      {(isAddOpen || isEditOpen || viewOpen || deleteUserId) && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/40 px-4 py-6">
          {isAddOpen && (
            <div className="w-full max-w-3xl overflow-hidden rounded-[2rem] bg-white p-6 shadow-xl md:max-h-[calc(100vh-4rem)] md:overflow-y-auto">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-slate-950">Ajouter un utilisateur</h2>
                  <p className="mt-2 text-sm text-slate-500">Remplissez les informations pour créer un nouvel utilisateur.</p>
                </div>
                <button type="button" onClick={() => setIsAddOpen(false)} className="text-slate-500 transition hover:text-slate-900">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={addForm.handleSubmit(handleAdd)} className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-600">Prénom</label>
                  <input
                    type="text"
                    placeholder="Votre prénom"
                    {...addForm.register('first_name')}
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  />
                  {addForm.formState.errors.first_name && <p className="text-sm text-rose-600">{addForm.formState.errors.first_name.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-600">Nom</label>
                  <input
                    type="text"
                    placeholder="Votre nom"
                    {...addForm.register('last_name')}
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  />
                  {addForm.formState.errors.last_name && <p className="text-sm text-rose-600">{addForm.formState.errors.last_name.message}</p>}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-600">Email</label>
                  <input
                    type="email"
                    placeholder="vous@exemple.com"
                    {...addForm.register('email')}
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  />
                  {addForm.formState.errors.email && <p className="text-sm text-rose-600">{addForm.formState.errors.email.message}</p>}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-600">Téléphone</label>
                  <input
                    type="text"
                    placeholder="+212 6XX XXX XXX"
                    {...addForm.register('phone')}
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  />
                  {addForm.formState.errors.phone && <p className="text-sm text-rose-600">{addForm.formState.errors.phone.message}</p>}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-600">Adresse</label>
                  <input
                    type="text"
                    placeholder="idriss@gmail.com"
                    {...addForm.register('address')}
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  />
                  {addForm.formState.errors.address && <p className="text-sm text-rose-600">{addForm.formState.errors.address.message}</p>}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-600">Rôle</label>
                  <select
                    {...addForm.register('role')}
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="Administrateur">Administrateur</option>
                    <option value="Apprenant">Apprenant</option>
                  </select>
                  {addForm.formState.errors.role && <p className="text-sm text-rose-600">{addForm.formState.errors.role.message}</p>}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-600">Mot de passe</label>
                  <input
                    type="password"
                    placeholder="Mot de passe"
                    {...addForm.register('password')}
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  />
                  {addForm.formState.errors.password && <p className="text-sm text-rose-600">{addForm.formState.errors.password.message}</p>}
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-slate-600">Confirmer le mot de passe</label>
                  <input
                    type="password"
                    placeholder="Confirmer le mot de passe"
                    {...addForm.register('confirmPassword')}
                    className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  />
                  {addForm.formState.errors.confirmPassword && <p className="text-sm text-rose-600">{addForm.formState.errors.confirmPassword.message}</p>}
                </div>

                <div className="md:col-span-2 flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setIsAddOpen(false)}
                    className="inline-flex h-12 items-center justify-center rounded-3xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                    disabled={actionLoading}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-12 items-center justify-center rounded-3xl bg-blue-900 px-5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-70"
                    disabled={actionLoading}
                  >
                    {actionLoading ? <Loader2 size={18} className="mr-2 animate-spin" /> : null}
                    Créer l'utilisateur
                  </button>
                </div>
              </form>
            </div>
          )}

          {isEditOpen && (
            <div className="w-full max-w-3xl overflow-hidden rounded-[2rem] bg-white p-6 shadow-xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-slate-950">Modifier un utilisateur</h2>
                  <p className="mt-2 text-sm text-slate-500">Mettez à jour les informations et enregistrez les modifications.</p>
                </div>
                <button type="button" onClick={() => setIsEditOpen(false)} className="text-slate-500 transition hover:text-slate-900">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={editForm.handleSubmit(handleEdit)} className="grid gap-4 md:grid-cols-2">
                {['first_name', 'last_name', 'email', 'phone', 'password', 'confirmPassword', 'role', 'status', 'address'].map((field) => {
                  const isTextArea = field === 'address';
                  const labelMap = {
                    first_name: 'Prénom',
                    last_name: 'Nom',
                    email: 'Email',
                    phone: 'Téléphone',
                    password: 'Mot de passe',
                    confirmPassword: 'Confirmation',
                    role: 'Rôle',
                    status: 'Statut',
                    address: 'Adresse',
                  };
                  const error = editForm.formState.errors[field];
                  if (field === 'role' || field === 'status') {
                    const options = field === 'role'
                      ? [
                          { value: 'Administrateur', label: 'Administrateur' },
                          { value: 'Apprenant', label: 'Apprenant' },
                        ]
                      : [
                          { value: 'actif', label: 'Actif' },
                          { value: 'inactif', label: 'Inactif' },
                        ];
                    return (
                      <div key={field} className="space-y-2">
                        <label className="text-sm font-medium text-slate-600">{labelMap[field]}</label>
                        <select
                          {...editForm.register(field)}
                          className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                        >
                          {options.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                          ))}
                        </select>
                        {error && <p className="text-sm text-rose-600">{error.message}</p>}
                      </div>
                    );
                  }
                  return (
                    <div key={field} className="space-y-2 md:col-span-2">
                      <label className="text-sm font-medium text-slate-600">{labelMap[field]}</label>
                      {isTextArea ? (
                        <textarea
                          {...editForm.register(field)}
                          rows={3}
                          className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                        />
                      ) : (
                        <input
                          type={field.includes('password') ? 'password' : field === 'email' ? 'email' : 'text'}
                          {...editForm.register(field)}
                          className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                        />
                      )}
                      {error && <p className="text-sm text-rose-600">{error.message}</p>}
                    </div>
                  );
                })}
                <div className="md:col-span-2 flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setIsEditOpen(false)}
                    className="inline-flex h-12 items-center justify-center rounded-3xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                    disabled={actionLoading}
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-12 items-center justify-center rounded-3xl bg-blue-900 px-5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:opacity-70"
                    disabled={actionLoading}
                  >
                    {actionLoading ? <Loader2 size={18} className="mr-2 animate-spin" /> : null}
                    Enregistrer
                  </button>
                </div>
              </form>
            </div>
          )}

          {viewOpen && (
            <div className="w-full max-w-2xl overflow-hidden rounded-[2rem] bg-white p-6 shadow-xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-slate-950">Détails de l’utilisateur</h2>
                  <p className="mt-2 text-sm text-slate-500">Informations complètes de l’utilisateur sélectionné.</p>
                </div>
                <button type="button" onClick={() => setViewOpen(false)} className="text-slate-500 transition hover:text-slate-900">
                  <X size={24} />
                </button>
              </div>
              {viewLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, index) => (
                    <div key={index} className="h-6 w-full rounded-full bg-slate-100 animate-pulse" />
                  ))}
                </div>
              ) : details ? (
                <div className="space-y-6">
                  <div className="flex items-center gap-4 rounded-[1.75rem] border border-slate-200 bg-slate-50 p-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-blue-900 text-xl font-semibold text-white">
                      {getFullName(details).slice(0, 2).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <p className="text-xl font-semibold text-slate-950">{getFullName(details)}</p>
                      <p className="text-sm text-slate-500">{details.email || '—'}</p>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {[
                      { label: 'Prénom', value: details.first_name },
                      { label: 'Nom', value: details.last_name },
                      { label: 'Téléphone', value: details.phone },
                      { label: 'Adresse', value: details.address },
                      { label: 'Rôle', value: getRole(details).label },
                      { label: 'Statut', value: getStatus(details).label },
                      { label: 'Créé le', value: formatDate(details.created_at || details.createdAt) },
                      { label: 'Dernière modification', value: formatDate(details.updated_at || details.updatedAt) },
                    ].map((item) => (
                      <div key={item.label} className="rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm">
                        <p className="text-xs uppercase tracking-[0.25em] text-slate-500">{item.label}</p>
                        <p className="mt-2 text-sm font-medium text-slate-950">{item.value || '—'}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-slate-500">Aucun détail disponible.</p>
              )}
            </div>
          )}

          {deleteUserId && (
            <div className="w-full max-w-lg overflow-hidden rounded-[2rem] bg-white p-6 shadow-xl">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-rose-100 text-rose-700">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h2 className="text-2xl font-semibold text-slate-950">Supprimer l’utilisateur</h2>
                  <p className="mt-2 text-sm text-slate-500">Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.</p>
                </div>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setDeleteUserId(null)}
                  className="inline-flex h-12 items-center justify-center rounded-3xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                  disabled={actionLoading}
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="inline-flex h-12 items-center justify-center rounded-3xl bg-rose-600 px-5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-70"
                  disabled={actionLoading}
                >
                  {actionLoading ? <Loader2 size={18} className="mr-2 animate-spin" /> : null}
                  Supprimer
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
