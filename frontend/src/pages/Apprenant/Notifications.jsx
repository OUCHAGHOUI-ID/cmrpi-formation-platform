import { useEffect, useState } from 'react'
import { Bell, CheckCircle, Clock3 } from 'lucide-react'
import notificationService from '../../services/notificationService'

function formatDate(value) {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ' à ' + date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

export default function NotificationsApprenant() {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)

  const loadNotifications = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await notificationService.getMyNotifications()
      setNotifications(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Impossible de charger les notifications.')
      setNotifications([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  const handleMarkAsRead = async (notificationId) => {
    if (!notificationId) return
    setRefreshing(true)
    try {
      await notificationService.markAsRead(notificationId)
      await loadNotifications()
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Impossible de marquer comme lu.')
    } finally {
      setRefreshing(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-blue-600">Notifications</p>
            <h1 className="mt-2 text-3xl font-semibold text-slate-900">Mes notifications</h1>
            <p className="mt-2 text-sm text-slate-500">Consultez les dernières alertes liées à vos inscriptions, paiements, sessions et documents.</p>
          </div>
          <button
            type="button"
            onClick={loadNotifications}
            disabled={loading || refreshing}
            className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Clock3 className="h-4 w-4" />
            Actualiser
          </button>
        </div>
      </div>

      <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm">
        {error ? (
          <div className="rounded-3xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>
        ) : null}

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="animate-pulse rounded-3xl bg-slate-100 p-5" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-600">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-700">
              <Bell className="h-6 w-6" />
            </div>
            <p className="mt-4 font-semibold text-slate-900">Aucune notification</p>
            <p className="mt-2">Toutes vos notifications apparaîtront ici.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div key={notification.id} className={`rounded-3xl border px-5 py-4 ${notification.isRead ? 'border-slate-200 bg-white' : 'border-blue-200 bg-blue-50'}`}>
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-sm uppercase tracking-[0.24em] text-slate-500">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-700">
                        <Bell className="h-4 w-4" />
                      </span>
                      <span>{notification.isRead ? 'Lue' : 'Non lue'}</span>
                    </div>
                    <h2 className="mt-3 text-lg font-semibold text-slate-900">{notification.title}</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{notification.message}</p>
                  </div>
                  <div className="flex flex-col items-start gap-3 sm:items-end">
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-slate-700">{formatDate(notification.createdAt)}</span>
                    <button
                      type="button"
                      disabled={notification.isRead || refreshing}
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <CheckCircle className="h-4 w-4" />
                      {notification.isRead ? 'Déjà lu' : 'Marquer lu'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
