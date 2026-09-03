import React, { useState } from 'react';
import { Menu, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import NotificationBell from './layout/NotificationBell';

export default function Header({
  user: userProp,
  toggleSidebar = () => {},
  searchPlaceholder = 'Rechercher...',
  profileRoute = '/profile',
}) {
  const userFromStore = useAuthStore((s) => s.user);
  const user = userProp ?? userFromStore;
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const initials = `${user?.first_name?.[0] || ''}${user?.last_name?.[0] || ''}`.toUpperCase();

  return (
    <header
      style={{
        height: 64,
        background: '#fff',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        position: 'sticky',
        top: 0,
        zIndex: 1200,
        boxShadow: 'var(--shadow-sm)',
        flexShrink: 0,
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Basculer la barre latérale"
          style={{
            height: 44,
            width: 44,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 12,
            border: '1px solid rgba(203,213,225,0.6)',
            background: '#f8fafc',
            position: 'relative',
            zIndex: 1300,
            pointerEvents: 'auto',
          }}
        >
          <Menu size={18} />
        </button>

        <div style={{ position: 'relative', width: 280 }} className="hidden sm:block">
          <Search style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'rgba(148,163,184,1)' }} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                const q = (query || '').trim();
                if (!q) return;
                const role = (user?.role_name || user?.role || '').toString();
                const isAdmin = /admin|administrateur/i.test(role);
                if (isAdmin) navigate(`/admin/search?query=${encodeURIComponent(q)}`);
                else navigate(`/apprenant/search?query=${encodeURIComponent(q)}`);
              }
            }}
            placeholder={searchPlaceholder}
            className="form-input"
            style={{
              width: '100%',
              height: 38,
              paddingLeft: 44,
              paddingRight: 12,
              borderRadius: 20,
              border: '1px solid rgba(226,232,240,0.8)',
              background: '#f8fafc',
              outline: 'none',
              color: '#0f172a',
            }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <NotificationBell />

        <Link
          to={profileRoute}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 12, padding: '8px 12px', borderRadius: 20, background: '#fff', boxShadow: '0 6px 18px rgba(6,21,40,0.06)', textDecoration: 'none' }}
        >
          <span style={{ height: 42, width: 42, borderRadius: '50%', display: 'grid', placeItems: 'center', color: '#fff', background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', fontWeight: 700 }}>
            {initials || 'U'}
          </span>

          <div style={{ display: 'none' }} className="hidden sm:block">
            <p style={{ margin: 0, fontWeight: 600 }}>{user ? `${user.first_name} ${user.last_name}` : 'Utilisateur'}</p>
            <p style={{ margin: 0, fontSize: 11, letterSpacing: '0.12em', color: '#fb923c', textTransform: 'uppercase' }}>{user?.role_name || user?.role || 'Utilisateur'}</p>
          </div>
        </Link>
      </div>
    </header>
  );
}
