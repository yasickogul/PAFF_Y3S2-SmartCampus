import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Wrench } from 'lucide-react'
import { ticketService } from '../services'
import { formatDate, ticketStatusBadge, priorityBadge } from '../utils/helpers'

export default function TicketsPage() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    ticketService.getMyTickets()
      .then(r => setTickets(r.data))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ maxWidth: 820 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600 }}>My tickets</h1>
        <Link to="/tickets/new" className="btn btn-primary">
          <Plus size={15} /> Report incident
        </Link>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div className="spinner" style={{ width: 28, height: 28 }} />
        </div>
      ) : tickets.length === 0 ? (
        <div className="card" style={{ padding: 60, textAlign: 'center', color: 'var(--color-text-3)' }}>
          <Wrench size={40} style={{ opacity: .3, marginBottom: 12 }} />
          <p style={{ marginBottom: 16 }}>No tickets reported yet</p>
          <Link to="/tickets/new" className="btn btn-primary">Report an incident</Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {tickets.map(t => (
            <Link key={t.id} to={`/tickets/${t.id}`} style={{ textDecoration: 'none' }}>
              <div className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, transition: 'box-shadow .15s' }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 500, marginBottom: 3, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {t.description}
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--color-text-3)' }}>
                    {t.location} · {t.category?.replace(/_/g, ' ')} · {formatDate(t.createdAt)}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                  <span className={`badge ${priorityBadge[t.priority]}`}>{t.priority}</span>
                  <span className={`badge ${ticketStatusBadge[t.status]}`}>{t.status}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
