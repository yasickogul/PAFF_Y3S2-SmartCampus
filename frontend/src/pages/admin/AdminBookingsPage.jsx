import { useEffect, useState } from 'react'
import { CalendarDays, CheckCircle, XCircle, Filter } from 'lucide-react'
import toast from 'react-hot-toast'
import { bookingService } from '../../services'
import { formatDate, formatTime, bookingStatusBadge, getErrorMessage } from '../../utils/helpers'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import StatCard from '../../components/ui/StatCard'
import Modal from '../../components/ui/Modal'

const STATUSES = ['ALL', 'PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']

export default function AdminBookingsPage() {
  const [bookings, setBookings]       = useState([])
  const [loading, setLoading]         = useState(true)
  const [filter, setFilter]           = useState('PENDING')
  const [selected, setSelected]       = useState(null)
  const [reviewModal, setReviewModal] = useState(false)
  const [decision, setDecision]       = useState('APPROVED')
  const [reason, setReason]           = useState('')
  const [submitting, setSubmitting]   = useState(false)

  const load = () => {
    setLoading(true)
    bookingService.getAll().then(r => setBookings(r.data)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const visible = filter === 'ALL' ? bookings : bookings.filter(b => b.status === filter)
  const counts = {
    total:    bookings.length,
    pending:  bookings.filter(b => b.status === 'PENDING').length,
    approved: bookings.filter(b => b.status === 'APPROVED').length,
    rejected: bookings.filter(b => b.status === 'REJECTED').length,
  }

  const openReview = (b) => {
    if (b.status !== 'PENDING') return
    setSelected(b); setDecision('APPROVED'); setReason(''); setReviewModal(true)
  }

  const handleReview = async () => {
    if (decision === 'REJECTED' && !reason.trim()) return
    setSubmitting(true)
    try {
      await bookingService.review(selected.id, decision, reason)
      toast.success(`Booking ${decision.toLowerCase()}`)
      setReviewModal(false); load()
    } catch (e) { toast.error(getErrorMessage(e)) }
    finally { setSubmitting(false) }
  }

  const columns = [
    {
      key: 'user', label: 'Requested by',
      render: b => (
        <div>
          <div style={{ fontWeight: 500, fontSize: 13 }}>{b.user?.name}</div>
          <div style={{ fontSize: 12, color: 'var(--color-text-3)' }}>{b.user?.email}</div>
        </div>
      ),
    },
    {
      key: 'resource', label: 'Resource',
      render: b => (
        <div>
          <div style={{ fontWeight: 500, fontSize: 13 }}>{b.resource?.name}</div>
          <div style={{ fontSize: 12, color: 'var(--color-text-3)' }}>{b.resource?.location}</div>
        </div>
      ),
    },
    {
      key: 'when', label: 'Date & time',
      render: b => (
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>
          <div>{formatDate(b.bookingDate)}</div>
          <div style={{ color: 'var(--color-text-3)' }}>{formatTime(b.startTime)} – {formatTime(b.endTime)}</div>
        </div>
      ),
    },
    {
      key: 'purpose', label: 'Purpose',
      render: b => <span style={{ fontSize: 13, color: 'var(--color-text-2)' }}>{b.purpose}</span>,
    },
    {
      key: 'status', label: 'Status',
      render: b => <span className={`badge ${bookingStatusBadge[b.status]}`}>{b.status}</span>,
    },
    {
      key: 'actions', label: '',
      render: b => b.status === 'PENDING' ? (
        <button className="btn btn-sm btn-primary" onClick={e => { e.stopPropagation(); openReview(b) }}>
          Review
        </button>
      ) : b.reviewReason ? (
        <span style={{ fontSize: 12, color: 'var(--color-text-3)', fontStyle: 'italic', maxWidth: 140, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {b.reviewReason}
        </span>
      ) : null,
    },
  ]

  return (
    <div style={{ maxWidth: 1100 }}>
      <PageHeader title="Booking management" subtitle="Review and approve or reject booking requests" />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 28 }}>
        <StatCard label="Total"    value={counts.total}    icon={CalendarDays} color="var(--color-primary)" bg="var(--color-primary-s)" />
        <StatCard label="Pending"  value={counts.pending}  icon={Filter}       color="var(--color-warning)" bg="var(--color-warning-s)" />
        <StatCard label="Approved" value={counts.approved} icon={CheckCircle}  color="var(--color-success)" bg="var(--color-success-s)" />
        <StatCard label="Rejected" value={counts.rejected} icon={XCircle}      color="var(--color-danger)"  bg="var(--color-danger-s)" />
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {STATUSES.map(s => (
          <button key={s} onClick={() => setFilter(s)} className="btn btn-sm" style={{
            background: filter === s ? 'var(--color-primary)' : 'var(--color-surface)',
            color:      filter === s ? '#fff' : 'var(--color-text-2)',
            border:     `1px solid ${filter === s ? 'var(--color-primary)' : 'var(--color-border)'}`,
          }}>
            {s}
            {s === 'PENDING' && counts.pending > 0 && (
              <span style={{ marginLeft: 6, background: filter === 'PENDING' ? 'rgba(255,255,255,.25)' : 'var(--color-warning-s)', color: filter === 'PENDING' ? '#fff' : 'var(--color-warning)', borderRadius: 99, padding: '0 6px', fontSize: 11 }}>
                {counts.pending}
              </span>
            )}
          </button>
        ))}
      </div>

      <DataTable columns={columns} rows={visible} loading={loading} emptyMessage="No bookings for this filter" onRowClick={openReview} />

      {/* Review modal */}
      <Modal open={reviewModal} onClose={() => setReviewModal(false)} title="Review booking" width={500}>
        {selected && (
          <>
            <div style={{ background: 'var(--color-surface-2)', borderRadius: 'var(--radius-md)', padding: '14px 16px', marginBottom: 20, fontSize: 13 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {[
                  ['Resource',     selected.resource?.name],
                  ['Requested by', selected.user?.name],
                  ['Date',         formatDate(selected.bookingDate)],
                  ['Time',         `${formatTime(selected.startTime)} – ${formatTime(selected.endTime)}`],
                ].map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize: 11, color: 'var(--color-text-3)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 2 }}>{k}</div>
                    <div style={{ fontWeight: 500 }}>{v}</div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 10 }}>
                <div style={{ fontSize: 11, color: 'var(--color-text-3)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 2 }}>Purpose</div>
                <div>{selected.purpose}</div>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 16 }}>
              <label className="form-label">Decision</label>
              <div style={{ display: 'flex', gap: 10 }}>
                {['APPROVED', 'REJECTED'].map(d => (
                  <button key={d} type="button" onClick={() => setDecision(d)} style={{
                    flex: 1, padding: 9, borderRadius: 'var(--radius-md)', cursor: 'pointer',
                    fontWeight: 500, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                    border: `2px solid ${decision === d ? (d === 'APPROVED' ? 'var(--color-success)' : 'var(--color-danger)') : 'var(--color-border)'}`,
                    background: decision === d ? (d === 'APPROVED' ? 'var(--color-success-s)' : 'var(--color-danger-s)') : 'transparent',
                    color: decision === d ? (d === 'APPROVED' ? 'var(--color-success)' : 'var(--color-danger)') : 'var(--color-text-2)',
                  }}>
                    {d === 'APPROVED' ? <CheckCircle size={15} /> : <XCircle size={15} />} {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label">{decision === 'REJECTED' ? 'Rejection reason *' : 'Note (optional)'}</label>
              <textarea className="form-textarea" rows={3}
                placeholder={decision === 'REJECTED' ? 'Explain why…' : 'Optional note for the requester…'}
                value={reason} onChange={e => setReason(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => setReviewModal(false)}>Cancel</button>
              <button
                className={`btn ${decision === 'APPROVED' ? 'btn-primary' : 'btn-danger'}`}
                onClick={handleReview}
                disabled={submitting || (decision === 'REJECTED' && !reason.trim())}
              >
                {submitting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : `${decision === 'APPROVED' ? 'Approve' : 'Reject'} booking`}
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
