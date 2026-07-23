import { Menu, Search, Bell } from 'lucide-react';
import { useOutletContext } from 'react-router-dom';

export default function AdminHeader() {
  const { toggleSidebar } = useOutletContext() ?? { toggleSidebar: () => {} };

  return (
    <header className="flex flex-col gap-4 rounded-[2rem] border border-slate-200/70 bg-white p-4 shadow-sm shadow-slate-200/30 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          className="inline-flex h-12 w-12 items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
          aria-label="Basculer la barre latérale"
        >
          <Menu size={20} />
        </button>
        <div className="relative w-full max-w-2xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Rechercher dans la plateforme..."
            className="w-full rounded-[1.75rem] border border-slate-200 bg-slate-50 py-4 pl-12 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="relative inline-flex h-12 w-12 items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
          aria-label="Notifications"
        >
          <Bell size={18} />
          <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-orange-500 px-1.5 text-[0.65rem] font-bold text-white">2</span>
        </button>
        <div className="inline-flex items-center gap-3 rounded-[1.75rem] bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-lg shadow-slate-200/20">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-500 text-sm font-semibold text-white">YT</span>
          <div className="hidden sm:block">
            <p className="font-semibold">Youssef Tazi</p>
            <p className="text-xs uppercase tracking-[0.25em] text-orange-500">Administrateur</p>
          </div>
        </div>
      </div>
    </header>
  );
}
