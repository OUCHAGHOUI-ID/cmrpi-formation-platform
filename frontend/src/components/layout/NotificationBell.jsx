import { useEffect, useRef, useState } from 'react';
import { BellRing } from 'lucide-react';
import notificationService from '../../services/notificationService';
import NotificationDropdown from './NotificationDropdown';

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    let mounted = true;
    notificationService.getNotifications()
      .then((data) => { if (mounted) setUnread((data||[]).filter(n=>!n.isRead).length); })
      .catch(()=>{});
    return ()=> { mounted=false; };
  }, []);

  useEffect(() => {
    function onDocClick(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={()=>setOpen(v=>!v)} aria-label="Notifications" className="relative inline-flex h-12 w-12 items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100">
        <BellRing size={18} />
        {unread>0 && (
          <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-orange-500 px-1.5 text-[0.65rem] font-bold text-white">
            {unread>99? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-14 z-50">
          <NotificationDropdown onClose={()=>{ setOpen(false); /* refresh unread */ notificationService.getNotifications().then(d=>setUnread((d||[]).filter(n=>!n.isRead).length)).catch(()=>{}); }} />
        </div>
      )}
    </div>
  );
}
