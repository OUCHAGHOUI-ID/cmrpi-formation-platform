import SessionRow from './SessionRow';

export default function SessionTable({ sessions, onView }) {
  return (
    <div className="overflow-hidden rounded-[2rem] border border-slate-200/80 bg-white shadow-sm shadow-slate-200/40">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Formation</th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Date début</th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Date fin</th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Places restantes</th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Statut</th>
              <th className="px-4 py-4 text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Action</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <SessionRow
                key={session.session_id || session.registration_id}
                session={session}
                onView={() => onView(session)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
