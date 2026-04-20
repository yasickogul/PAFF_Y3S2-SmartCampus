import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, CalendarDays } from 'lucide-react'
import toast from 'react-hot-toast'
import { bookingService } from '../services'
import { formatDate, formatTime, bookingStatusBadge, getErrorMessage } from '../utils/helpers'

export default function BookingsPage() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading]   = useState(true)

  const load = () => {
    setLoading(true)
    bookingService.getMyBookings()
      .then(r => setBookings(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleCancel = async (id) => {
    if (!confirm('Cancel this booking?')) return
    try {
      await bookingService.cancel(id)
      toast.success('Booking cancelled')
      load()
    } catch (e) {
      toast.error(getErrorMessage(e))
    }
  }

  return (
    <div style={{ maxWidth: 820 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600 }}>My bookings</h1>
        <Link to="/bookings/new" className="btn btn-primary">
          <Plus size={15} /> New booking
        </Link>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <div className="spinner" style={{ width: 28, height: 28 }} />
        </div>
      ) : bookings.length === 0 ? (
        <div className="card" style={{ padding: 60, textAlign: 'center', color: 'var(--color-text-3)' }}>
          <CalendarDays size={40} style={{ opacity: .3, marginBottom: 12 }} />
          <p style={{ marginBottom: 16 }}>You have no bookings yet</p>
          <Link to="/bookings/new" className="btn btn-primary">Make your first booking</Link>
        </div>
      ) : (
        <div className="card" style={{ overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ background: 'var(--color-surface-2)', borderBottom: '1px solid var(--color-border)' }}>
                {['Resource', 'Date', 'Time', 'Purpose', 'Status', ''].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: 'var(--color-text-2)', textTransform: 'uppercase', letterSpacing: '.05em' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr key={b.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '12px 16px', fontWeight: 500 }}>{b.resource?.name}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-2)' }}>{formatDate(b.bookingDate)}</td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-2)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>
                    {formatTime(b.startTime)} – {formatTime(b.endTime)}
                  </td>
                  <td style={{ padding: '12px 16px', color: 'var(--color-text-2)', maxWidth: 180, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.purpose}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span className={`badge ${bookingStatusBadge[b.status]}`}>{b.status}</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    {(b.status === 'PENDING' || b.status === 'APPROVED') && (
                      <button className="btn btn-sm btn-danger" onClick={() => handleCancel(b.id)}>
                        Cancel
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
