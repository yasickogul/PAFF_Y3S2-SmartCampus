import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { ticketService } from '../services'
import { formatDateTime, ticketStatusBadge, priorityBadge, getErrorMessage } from '../utils/helpers'
import PageHeader from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import Modal from '../components/ui/Modal'

const STATUSES = ['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED']
const UPDATABLE = ['IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED']

export default function TechnicianTicketsPage() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('ALL')
  const [selected, setSelected] = useState(null)
  const [detailModal, setDetailModal] = useState(false)
  const [newStatus, setNewStatus] = useState('IN_PROGRESS')
  const [notes, setNotes] = useState('')
  const [rejectReason, setRejectReason] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [assigning, setAssigning] = useState(false)

  const load = () => {
    setLoading(true)
    ticketService.getAll().then(r => setTickets(r.data)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openDetail = (ticket) => {
    setSelected(ticket)
    setNewStatus(ticket.status === 'OPEN' ? 'IN_PROGRESS' : ticket.status)
    setNotes(ticket.resolutionNotes || '')
    setRejectReason(ticket.rejectReason || '')
    setDetailModal(true)
  }

  const handleAssignToMe = async () => {
    if (!selected) return
    setAssigning(true)
    try {
      const res = await ticketService.assign(selected.id)
      setSelected(res.data)
      toast.success('Ticket assigned to you')
      load()
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setAssigning(false)
    }
  }

  const handleUpdate = async () => {
    if (!selected) return
    setSubmitting(true)
    try {
      await ticketService.updateStatus(selected.id, newStatus, notes || null, rejectReason || null)
      toast.success('Ticket status updated')
      setDetailModal(false)
      load()
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setSubmitting(false)
    }
  }

  const visible = filter === 'ALL' ? tickets : tickets.filter(ticket => ticket.status === filter)

  const columns = [
    {
      key: 'description', label: 'Issue',
      render: t => (
        <div>
          <div style={{ fontWeight: 500, fontSize: 13 }}>{t.description}</div>
          <div style={{ fontSize: 12, color: 'var(--color-text-3)' }}>{t.location} · {t.category?.replace(/_/g, ' ')}</div>
        </div>
      ),
    },
    {
      key: 'priority', label: 'Priority',
      render: t => <span className={`badge ${priorityBadge[t.priority]}`}>{t.priority}</span>,
    },
    {
      key: 'status', label: 'Status',
      render: t => <span className={`badge ${ticketStatusBadge[t.status]}`}>{t.status?.replace('_', ' ')}</span>,
    },
    {
      key: 'assigned', label: 'Assigned',
      render: t => <span style={{ fontSize: 13 }}>{t.assignedTo?.name || 'Unassigned'}</span>,
    },
    {
      key: 'createdAt', label: 'Submitted',
      render: t => <span style={{ fontSize: 12, color: 'var(--color-text-3)', fontFamily: 'var(--font-mono)' }}>{formatDateTime(t.createdAt)}</span>,
    },
  ]

  return (
    <div style={{ maxWidth: 1100 }}>
      <PageHeader title="Technician tickets" subtitle="View all incident tickets and update work progress" />
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {STATUSES.map(s => (
          <button key={s} onClick={() => setFilter(s)} className="btn btn-sm" style={{
            background: filter === s ? 'var(--color-primary)' : 'var(--color-surface)',
            color: filter === s ? '#fff' : 'var(--color-text-2)',
            border: `1px solid ${filter === s ? 'var(--color-primary)' : 'var(--color-border)'}`,
          }}>
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>
      <DataTable columns={columns} rows={visible} loading={loading} emptyMessage="No tickets for this status" onRowClick={openDetail} />

      <Modal open={detailModal} onClose={() => setDetailModal(false)} title="Update ticket" width={560}>
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ background: 'var(--color-surface-2)', borderRadius: 'var(--radius-md)', padding: '12px 14px', fontSize: 13 }}>
              <p style={{ marginBottom: 6, fontWeight: 500 }}>{selected.description}</p>
              <p style={{ color: 'var(--color-text-3)' }}>{selected.location} · {selected.category?.replace(/_/g, ' ')}</p>
            </div>
            <button className="btn btn-outline" onClick={handleAssignToMe} disabled={assigning}>
              {assigning ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Assign to me'}
            </button>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select className="form-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                {UPDATABLE.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
            {(newStatus === 'RESOLVED' || newStatus === 'CLOSED') && (
              <div className="form-group">
                <label className="form-label">Resolution notes</label>
                <textarea className="form-textarea" rows={3} value={notes} onChange={e => setNotes(e.target.value)} />
              </div>
            )}
            {newStatus === 'REJECTED' && (
              <div className="form-group">
                <label className="form-label">Rejection reason *</label>
                <textarea className="form-textarea" rows={2} value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button className="btn btn-outline" onClick={() => setDetailModal(false)}>Close</button>
              <button className="btn btn-primary" onClick={handleUpdate} disabled={submitting || (newStatus === 'REJECTED' && !rejectReason.trim())}>
                {submitting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Save update'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
