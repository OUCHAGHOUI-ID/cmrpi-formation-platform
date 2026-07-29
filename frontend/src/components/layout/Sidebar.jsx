import React from 'react'
import { NavLink } from 'react-router-dom'
import {
  Home,
  User,
  BookOpen,
  Calendar,
  Clipboard,
  CreditCard,
  Award,
  File,
  Bell,
  Settings,
  Globe,
  LogOut,
} from 'lucide-react'

const items = [
  { to: '/apprenant/dashboard', label: 'Dashboard', icon: Home },
  { to: '/apprenant/profile', label: 'Mon profil', icon: User },
  { to: '/apprenant/formations', label: 'Mes formations', icon: BookOpen },
  { to: '/apprenant/sessions', label: 'Mes sessions', icon: Calendar },
  { to: '/apprenant/inscriptions', label: 'Mes inscriptions', icon: Clipboard },
  { to: '/apprenant/paiements', label: 'Paiements', icon: CreditCard },
  { to: '/apprenant/certificats', label: 'Certificats', icon: Award },
  { to: '/apprenant/documents', label: 'Documents', icon: File },
  { to: '/apprenant/notifications', label: 'Notifications', icon: Bell },
  { to: '/apprenant/parametres', label: 'Paramètres', icon: Settings },
]

export default function Sidebar({ open, setOpen }) {
  return (
    <>
      {/* Backdrop for mobile when open */}
      <div
        className={`fixed inset-0 bg-black bg-opacity-40 z-30 transition-opacity md:hidden ${open ? 'opacity-100 visible' : 'opacity-0 invisible'}`}
        onClick={() => setOpen(false)}
      />

      <aside
        className={`fixed left-0 top-0 h-full w-64 bg-white border-r shadow-lg z-40 transform transition-transform duration-300 md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'} md:static`}
      >
        <div className="h-full flex flex-col">
          <div className="px-6 py-6 border-b">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-sky-600 rounded flex items-center justify-center text-white font-bold">CM</div>
              <div>
                <div className="font-semibold">CMRPI</div>
                <div className="text-xs text-gray-500">Espace Apprenant</div>
              </div>
            </div>
            <div className="mt-3 inline-block px-2 py-1 bg-sky-50 text-sky-700 text-xs rounded-full font-semibold">ESPACE APPRENANT</div>
          </div>

          <nav className="flex-1 overflow-auto px-2 py-4 space-y-1">
            {items.map((it) => (
              <NavLink
                key={it.to}
                to={it.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors hover:bg-sky-50 ${isActive ? 'bg-sky-700 text-white' : 'text-gray-700'}`
                }
                onClick={() => setOpen(false)}
              >
                <it.icon className="w-5 h-5" />
                <span className="text-sm">{it.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="px-4 py-4 border-t">
            <div className="flex flex-col gap-2">
              <a href="/" className="flex items-center gap-3 text-gray-700 hover:text-gray-900 px-2 py-2 rounded-md hover:bg-gray-50">
                <Globe className="w-4 h-4" />
                <span className="text-sm">Vue publique</span>
              </a>

              <button className="flex items-center gap-3 text-red-600 hover:text-red-800 px-2 py-2 rounded-md hover:bg-red-50">
                <LogOut className="w-4 h-4" />
                <span className="text-sm">Déconnexion</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  )
}
