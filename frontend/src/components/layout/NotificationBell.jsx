import { useCallback, useEffect, useRef, useState } from 'react';
import { BellRing } from 'lucide-react';
import notificationService from '../../services/notificationService';
import NotificationDropdown from './NotificationDropdown';

const REFRESH_INTERVAL_MS = 30000;

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  const refreshUnread = useCallback(async () => {
    try {
      const data = await notificationService.getMyNotifications();
      setUnread((data || []).filter((n) => !n.isRead).length);
    } catch (error) {
      // Silence errors on badge refresh; the user can still open the dropdown.
    }
  }, []);

  useEffect(() => {
    refreshUnread();
    const intervalId = window.setInterval(refreshUnread, REFRESH_INTERVAL_MS);
    return () => window.clearInterval(intervalId);
  }, [refreshUnread]);

  useEffect(() => {
    function onDocClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    refreshUnread();
  }, [open, refreshUnread]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className="relative inline-flex h-12 w-12 items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
      >
        <BellRing size={18} />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-orange-500 px-1.5 text-[0.65rem] font-bold text-white">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-14 z-50">
          <NotificationDropdown onClose={() => { setOpen(false); refreshUnread(); }} />
        </div>
      )}
    </div>
  );
}
