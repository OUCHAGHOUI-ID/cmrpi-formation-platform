import { useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import AdminHeader from './components/AdminHeader';
import {
  SessionTable,
  SessionDetailsModal,
  SessionFormModal,
  DeleteSessionDialog,
} from '../../components/sessions';
import formationService from '../../services/formation.service';
import sessionService from '../../services/session.service';

export default function SessionsPage() {
  const [sessions, setSessions] = useState([]);
  const [formations, setFormations] = useState([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [selectedFormation, setSelectedFormation] = useState(null);
  const [error, setError] = useState('');

  const sessionsWithFormation = useMemo(() => {
    const formationMap = new Map(
      formations.map((formation) => [String(formation.id || formation.formation_id), formation])
    );

    return sessions.map((session) => ({
      ...session,
      formation: formationMap.get(String(session.formation_id)) || null,
    }));
  }, [formations, sessions]);

  const totalSessions = sessions.length;

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setIsInitialLoading(true);
    setError('');

    try {
      const [sessionsData, formationsData] = await Promise.all([
        sessionService.getSessions(),
        formationService.getFormations(),
      ]);

      setSessions(Array.isArray(sessionsData) ? sessionsData : []);
      setFormations(Array.isArray(formationsData) ? formationsData : []);
    } catch (err) {
      const message = err.message || 'Impossible de charger les sessions.';
      setError(message);
      toast.error(message);
      setSessions([]);
      setFormations([]);
    } finally {
      setIsInitialLoading(false);
    }
  }

  const handleAddClick = () => {
    setSelectedSession(null);
    setIsFormOpen(true);
  };

  const handleView = async (session) => {
    setIsLoadingDetails(true);
    setError('');

    try {
      const sessionData = await sessionService.getSessionById(session.id);
      const formation = formations.find(
        (item) => String(item.id || item.formation_id) === String(sessionData.formation_id)
      );
      setSelectedSession(sessionData);
      setSelectedFormation(formation || null);
      setIsViewOpen(true);
    } catch (err) {
      const message = err.message || 'Impossible de charger la session.';
      setError(message);
      toast.error(message);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleEdit = async (session) => {
    setIsLoadingDetails(true);
    setError('');

    try {
      const sessionData = await sessionService.getSessionById(session.id);
      setSelectedSession(sessionData);
      setIsFormOpen(true);
    } catch (err) {
      const message = err.message || 'Impossible de charger la session.';
      setError(message);
      toast.error(message);
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleDelete = (session) => {
    setSelectedSession(session);
    setIsDeleteOpen(true);
  };

  const handleSubmit = async (values) => {
    setIsSubmitting(true);
    setError('');

    try {
      const payload = {
        formation_id: Number(values.formation_id),
        session_name: values.session_name,
        start_date: values.start_date,
        end_date: values.end_date,
        max_places: Number(values.max_places),
        available_places: selectedSession
          ? Math.min(Number(selectedSession.available_places ?? values.max_places), Number(values.max_places))
          : Number(values.max_places),
        status: values.status,
      };

      if (selectedSession) {
        const updated = await sessionService.updateSession(selectedSession.id, payload);
        setSessions((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
        toast.success('Session modifiée avec succès.');
      } else {
        const created = await sessionService.createSession(payload);
        setSessions((prev) => [created, ...prev]);
        toast.success('Session créée avec succès.');
      }

      setIsFormOpen(false);
      setSelectedSession(null);
      await fetchData();
    } catch (err) {
      const message = err.message || 'Impossible d’enregistrer la session.';
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedSession) return;
    setIsSubmitting(true);
    setError('');

    try {
      await sessionService.deleteSession(selectedSession.id);
      setSessions((prev) => prev.filter((item) => item.id !== selectedSession.id));
      toast.success('Session supprimée avec succès.');
      setIsDeleteOpen(false);
      setSelectedSession(null);
    } catch (err) {
      const message = err.message || 'Impossible de supprimer la session.';
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminHeader />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-4xl font-semibold text-slate-950">Gestion des sessions</h1>
          <p className="text-sm text-slate-500">
            <span className="font-semibold text-slate-700">{totalSessions}</span>{' '}
            {totalSessions > 1 ? 'sessions' : 'session'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAddClick}
          className="inline-flex items-center gap-2 rounded-2xl bg-[#1E3A8A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 active:scale-95"
        >
          <Plus size={18} />
          Nouvelle session
        </button>
      </div>

      {error ? (
        <div className="rounded-[2rem] border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          {error}
        </div>
      ) : (
        <SessionTable
          sessions={sessionsWithFormation}
          isLoading={isInitialLoading}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      <SessionDetailsModal
        isOpen={isViewOpen && !isLoadingDetails}
        onClose={() => setIsViewOpen(false)}
        session={selectedSession}
        formation={selectedFormation}
      />
      <SessionFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedSession(null);
        }}
        onSubmit={handleSubmit}
        session={selectedSession}
        formations={formations}
        isLoading={isSubmitting}
      />
      <DeleteSessionDialog
        isOpen={isDeleteOpen}
        onClose={() => {
          setIsDeleteOpen(false);
          setSelectedSession(null);
        }}
        onConfirm={handleConfirmDelete}
        session={selectedSession}
        isLoading={isSubmitting}
      />
    </div>
  );
}
