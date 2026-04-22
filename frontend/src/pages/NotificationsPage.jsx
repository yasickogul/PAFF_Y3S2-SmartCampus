import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useNotifications } from '../context/NotificationContext'
import { fromNow } from '../utils/helpers'

const TYPE_COLORS = {
  BOOKING_APPROVED:      'var(--color-success)',
  BOOKING_REJECTED:      'var(--color-danger)',
  BOOKING_CANCELLED:     'var(--color-text-3)',
  TICKET_STATUS_CHANGED: 'var(--color-warning)',
  TICKET_ASSIGNED:       'var(--color-info)',
  COMMENT_ADDED:         'var(--color-primary)',
}

export default function NotificationsPage() {
  const { notifications, fetchAll, markRead, markAllRead } = useNotifications()
  const navigate = useNavigate()

  useEffect(() => { fetchAll() }, [])

  const handleClick = async (n) => {
    if (!n.read) await markRead(n.id)
    if (n.refType === 'BOOKING') navigate(`/bookings`)
    if (n.refType === 'TICKET')  navigate(`/tickets/${n.refId}`)
  }

  const unread = notifications.filter(n => !n.read).length

  return (
    <div style={{ maxWidth: 680 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 600 }}>Notifications</h1>
          {unread > 0 && (
            <p style={{ fontSize: 13, color: 'var(--color-text-2)', marginTop: 2 }}>{unread} unread</p>
          )}
        </div>
        {unread > 0 && (
          <button className="btn btn-outline btn-sm" onClick={markAllRead}>
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="card" style={{ padding: 60, textAlign: 'center', color: 'var(--color-text-3)' }}>
          <Bell size={40} style={{ opacity: .3, marginBottom: 12 }} />
          <p>No notifications yet</p>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          {notifications.map((n, i) => (
            <div
              key={n.id}
              onClick={() => handleClick(n)}
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 14,
                padding: '14px 20px',
                borderBottom: i < notifications.length - 1 ? '1px solid var(--color-border)' : 'none',
                background: n.read ? 'transparent' : 'var(--color-primary-s)',
                cursor: 'pointer',
                transition: 'background .12s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = n.read ? 'var(--color-surface-2)' : '#dbeafe'}
              onMouseLeave={e => e.currentTarget.style.background = n.read ? 'transparent' : 'var(--color-primary-s)'}
            >
              <div style={{
                width: 8, height: 8, borderRadius: '50%', marginTop: 6, flexShrink: 0,
                background: n.read ? 'transparent' : TYPE_COLORS[n.type] || 'var(--color-primary)',
              }} />
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 14, fontWeight: n.read ? 400 : 500 }}>{n.message}</p>
                <p style={{ fontSize: 12, color: 'var(--color-text-3)', marginTop: 3 }}>{fromNow(n.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
