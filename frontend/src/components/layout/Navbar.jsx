import React, { useState } from 'react'
import { Menu, Search, Bell } from 'lucide-react'
import NotificationDropdown from './NotificationDropdown'

export default function Navbar({ setSidebarOpen }) {
  const [showNotifications, setShowNotifications] = useState(false)

  return (
    <header className="w-full bg-white border-b shadow-sm px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button
          className="p-2 rounded-md hover:bg-gray-100 md:hidden"
          onClick={() => setSidebarOpen((s) => !s)}
          aria-label="Ouvrir le menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden md:flex items-center bg-gray-100 rounded-md px-3 py-1 gap-2">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            placeholder="Rechercher une formation..."
            className="bg-transparent outline-none text-sm w-60"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative">
          <button
            className="p-2 rounded-md hover:bg-gray-100"
            onClick={() => setShowNotifications((s) => !s)}
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
          </button>
          {showNotifications && (
            <div className="absolute right-0 mt-2">
              <NotificationDropdown />
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-sky-600 flex items-center justify-center text-white font-medium">M</div>
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-sm font-medium">Mohammed El Amrani</span>
            <span className="text-xs text-gray-500">Apprenant</span>
          </div>
        </div>
      </div>
    </header>
  )
}
