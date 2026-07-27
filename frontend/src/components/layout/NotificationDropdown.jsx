import { useEffect, useRef, useState } from 'react';
import { Bell, Clock, CreditCard, FileText, User, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import notificationService from '../../services/notificationService';

const typeIcon = (type) => {
  const t = (type || '').toString().toLowerCase();
  if (t.includes('payment') || t.includes('paiement') || t.includes('pay')) return <CreditCard className="h-5 w-5" />;
  if (t.includes('registration') || t.includes('inscription')) return <User className="h-5 w-5" />;
  if (t.includes('certificate') || t.includes('certificat')) return <Clock className="h-5 w-5" />;
  if (t.includes('document') || t.includes('doc')) return <FileText className="h-5 w-5" />;
  if (t.includes('session')) return <Calendar className="h-5 w-5" />;
  return <Bell className="h-5 w-5" />;
};

export default function NotificationDropdown({ onClose }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    notificationService.getNotifications()
      .then((data) => { if (mounted) setNotifications(data); })
      .catch((err) => { if (mounted) setError(err?.message || 'Impossible de charger les notifications.'); })
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  // close on outside click
  useEffect(() => {
    function onDocClick(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose?.();
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [onClose]);

  const handleClick = (n) => {
    // navigate based on type
    const t = (n.type || '').toString().toLowerCase();
    if (t.includes('payment') || t.includes('paiement') || t.includes('pay')) navigate('/admin/payments');
    else if (t.includes('registration') || t.includes('inscription')) navigate('/admin/registrations');
    else if (t.includes('certificate') || t.includes('certificat')) navigate('/admin/certificates');
    else if (t.includes('document') || t.includes('doc')) navigate('/admin/documents');
    else if (t.includes('session')) navigate('/admin/sessions');
    else navigate('/admin/notifications');
    onClose?.();
  };

  return (
    <div ref={ref} className="z-50 w-[380px] max-h-[500px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div>
          <div className="text-sm font-semibold">Notifications</div>
          <div className="text-xs text-slate-500">{notifications.length} notification{notifications.length>1?'s':''}</div>
        </div>
        <button className="text-sm text-blue-600">Tout marquer comme lu</button>
      </div>

      <div className="max-h-[440px] overflow-auto">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-start gap-3 animate-pulse">
                <div className="h-10 w-10 rounded-full bg-slate-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-3/4 rounded bg-slate-200" />
                  <div className="h-3 w-1/2 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="p-4 text-sm text-rose-600">{error}</div>
        ) : notifications.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-600">
            <div className="text-3xl">🔔</div>
            <div className="mt-3 font-semibold">Aucune notification</div>
            <div className="mt-1">Vous n'avez aucune notification.</div>
          </div>
        ) : (
          <div className="divide-y">
            {notifications.map((n) => (
              <div key={n.id} onClick={()=>handleClick(n)} className={`flex cursor-pointer gap-3 px-4 py-4 hover:bg-slate-50 transition ${n.isRead ? 'bg-white' : 'bg-blue-50'}`}>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-800">
                  {typeIcon(n.type)}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-medium text-slate-900">{n.title}</div>
                    {!n.isRead && <div className="h-2 w-2 rounded-full bg-blue-500" />}
                  </div>
                  <div className="text-sm text-slate-600 mt-1">{n.message}</div>
                  <div className="text-xs text-slate-500 mt-2">{new Date(n.createdAt).toLocaleString()}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
