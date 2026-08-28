import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';
import {
  Home,
  User,
  Users,
  Layers,
  BookOpen,
  CalendarDays,
  ClipboardList,
  CreditCard,
  Landmark,
  Award,
  FileText,
  Bell,
  Settings,
  Globe,
  LogOut,
} from 'lucide-react';

const menuItems = [
  { label: 'Dashboard', to: '/admin/dashboard', icon: Home },
  { label: 'Profil', to: '/admin/profile', icon: User },
  { label: 'Utilisateurs', to: '/admin/users', icon: Users },
  { label: 'Catégories', to: '/admin/categories', icon: Layers },
  { label: 'Formations', to: '/admin/formations', icon: BookOpen },
  { label: 'Sessions', to: '/admin/sessions', icon: CalendarDays },
  { label: 'Inscriptions', to: '/admin/registrations', icon: ClipboardList },
  { label: 'Paiements', to: '/admin/payments', icon: CreditCard },
  { label: 'Certificats', to: '/admin/certificates', icon: Award },
  { label: 'Virements bancaires', to: '/admin/bank-transfers', icon: Landmark },
  { label: 'Documents', to: '/admin/documents', icon: FileText },
  { label: 'Notifications', to: '/admin/notifications', icon: Bell },
  { label: 'Actualités', to: '/admin/actualites', icon: FileText },
  { label: 'Témoignages', to: '/admin/temoignages', icon: FileText },
  { label: 'Paramètres', to: '/admin/parametres', icon: Settings },
];

export default function Sidebar({ mobileOpen, collapsed, onClose }) {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-50 shrink-0 transform overflow-hidden border-r border-slate-900 bg-[#0F172A] text-slate-100 shadow-[0_0_0_1px_rgba(255,255,255,0.04)] transition-all duration-300 ${collapsed ? 'w-[92px] lg:w-[92px] xl:w-[102px]' : 'w-[280px] lg:w-[280px] xl:w-[308px]'} ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:transform-none`}
    >
      <div className="flex h-full min-h-screen flex-col px-4 py-6 lg:px-5 lg:py-7">
        <div className="mb-6 rounded-[1.8rem] border border-slate-800/70 bg-[#111827] px-4 py-5 shadow-[0_20px_70px_-45px_rgba(15,23,42,0.9)]">
          <div className="flex items-center justify-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-base font-bold text-white shadow-lg shadow-orange-500/20">
              CM
            </div>
            {!collapsed && (
              <div className="space-y-1 overflow-hidden">
                <p className="text-[11px] font-semibold uppercase tracking-[0.45em] text-orange-400">CMRPI</p>
                <p className="text-base font-semibold text-white">Administration</p>
              </div>
            )}
          </div>
          {!collapsed && (
            <div className="mt-5 inline-flex rounded-full border border-orange-400/30 bg-orange-500/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-orange-300 shadow-sm">
              ESPACE ADMINISTRATEUR
            </div>
          )}
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto pr-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                to={item.to}
                title={item.label}
                className={`group flex items-center gap-3 rounded-[1.35rem] px-3 py-3 text-sm font-medium transition duration-300 ${
                  isActive
                    ? 'bg-[#111827] text-white shadow-[0_20px_60px_-40px_rgba(249,115,22,0.35)]'
                    : 'text-slate-300 hover:bg-[#111827] hover:text-white'
                }`}
                onClick={onClose}
              >
                <span
                  className={`flex h-10 w-10 min-w-[40px] items-center justify-center rounded-2xl transition ${
                    isActive
                      ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                      : 'bg-slate-900 text-slate-400 group-hover:bg-slate-800 group-hover:text-white'
                  }`}
                >
                  <Icon size={18} />
                </span>
                {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
                {isActive && !collapsed && <span className="h-8 w-1 rounded-full bg-orange-400" />}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3 border-t border-slate-800/40 pt-5">
          <Link
            to="/"
            onClick={onClose}
            title="Vue publique"
            className="group flex items-center gap-3 rounded-3xl border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-300 transition hover:border-slate-700 hover:bg-slate-900 hover:text-white"
          >
            <Globe size={18} />
            {!collapsed && <span>Vue publique</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="Déconnexion"
            className="group flex w-full items-center gap-3 rounded-3xl bg-[#111827] px-4 py-3 text-sm text-slate-300 transition hover:bg-orange-500 hover:text-white"
          >
            <LogOut size={18} />
            {!collapsed && <span>Déconnexion</span>}
          </button>
        </div>
      </div>
    </aside>
  );
}
