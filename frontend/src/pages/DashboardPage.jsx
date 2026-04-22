import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, CalendarDays, Wrench, Bell } from 'lucide-react'
import { bookingService, ticketService } from '../services'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import { formatDate, bookingStatusBadge, ticketStatusBadge } from '../utils/helpers'

export default function DashboardPage() {
  const { user, isAdmin, isTechnician } = useAuth()
  const { unreadCount } = useNotifications()
  const [bookings, setBookings] = useState([])
  const [tickets, setTickets]   = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([
      bookingService.getMyBookings(),
      isTechnician ? ticketService.getAll() : ticketService.getMyTickets(),
    ]).then(([b, t]) => {
      setBookings(b.data.slice(0, 5))
      setTickets(t.data.slice(0, 5))
    }).finally(() => setLoading(false))
  }, [isTechnician])

  const statCards = [
    {
      label: 'My bookings',
      value: bookings.length,
      icon: CalendarDays,
      color: 'var(--color-primary)',
      bg: 'var(--color-primary-s)',
      to: '/bookings',
    },
    {
      label: 'My tickets',
      value: tickets.length,
      icon: Wrench,
      color: 'var(--color-warning)',
      bg: 'var(--color-warning-s)',
      to: isTechnician ? '/technician/tickets' : '/tickets',
    },
    {
      label: 'Notifications',
      value: unreadCount,
      icon: Bell,
      color: 'var(--color-danger)',
      bg: 'var(--color-danger-s)',
      to: '/notifications',
    },
  ]

  return (
    <div style={{ maxWidth: 900 }}>
      <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 4 }}>
        Good {getGreeting()}, {user?.name?.split(' ')[0]}
      </h1>
      <p style={{ color: 'var(--color-text-2)', fontSize: 14, marginBottom: 28 }}>
        {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </p>

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 36 }}>
        {statCards.map(({ label, value, icon: Icon, color, bg, to }) => (
          <Link key={label} to={to} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 14, transition: 'box-shadow .15s' }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
              onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
            >
              <div style={{ width: 42, height: 42, borderRadius: 'var(--radius-md)', background: bg, display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Icon size={20} color={color} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 600 }}>{loading ? '—' : value}</div>
                <div style={{ fontSize: 13, color: 'var(--color-text-2)' }}>{label}</div>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Recent bookings */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>Recent bookings</h2>
            <Link to="/bookings" style={{ fontSize: 13, color: 'var(--color-primary)' }}>View all</Link>
          </div>
          {loading ? <LoadingRows /> : bookings.length === 0
            ? <Empty message="No bookings yet" />
            : bookings.map(b => (
              <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid var(--color-border)' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500 }}>{b.resource?.name || 'Resource'}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-3)' }}>{formatDate(b.bookingDate)}</div>
                </div>
                <span className={`badge ${bookingStatusBadge[b.status]}`}>{b.status}</span>
              </div>
            ))
          }
        </div>

        {/* Recent tickets */}
        <div className="card" style={{ padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>{isTechnician ? 'Recent queue tickets' : 'Recent tickets'}</h2>
            <Link to={isTechnician ? '/technician/tickets' : '/tickets'} style={{ fontSize: 13, color: 'var(--color-primary)' }}>View all</Link>
          </div>
          {loading ? <LoadingRows /> : tickets.length === 0
            ? <Empty message="No tickets yet" />
            : tickets.map(t => (
              <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid var(--color-border)' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 170 }}>{t.description}</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-3)' }}>{t.location}</div>
                </div>
                <span className={`badge ${ticketStatusBadge[t.status]}`}>{t.status}</span>
              </div>
            ))
          }
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ marginTop: 28, display: 'flex', gap: 12 }}>
        <Link to="/bookings/new" className="btn btn-primary">
          <CalendarDays size={15} /> New booking
        </Link>
        <Link to="/tickets/new" className="btn btn-outline">
          <Wrench size={15} /> Report incident
        </Link>
        {isTechnician && (
          <Link to="/technician/tickets" className="btn btn-outline">
            <Wrench size={15} /> Technician queue
          </Link>
        )}
        {isAdmin && (
          <Link to="/admin/bookings" className="btn btn-outline">
            <Building2 size={15} /> Admin panel
          </Link>
        )}
      </div>
    </div>
  )
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}

function LoadingRows() {
  return Array.from({ length: 3 }).map((_, i) => (
    <div key={i} style={{ height: 40, background: 'var(--color-surface-2)', borderRadius: 'var(--radius-sm)', marginBottom: 8, opacity: 0.6 }} />
  ))
}

function Empty({ message }) {
  return <p style={{ fontSize: 13, color: 'var(--color-text-3)', padding: '12px 0' }}>{message}</p>
}
