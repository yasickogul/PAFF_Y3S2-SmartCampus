import { useEffect, useState } from 'react'
import { Wrench, UserCheck, AlertTriangle, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { ticketService } from '../../services'
import { formatDateTime, ticketStatusBadge, priorityBadge, getErrorMessage } from '../../utils/helpers'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import StatCard from '../../components/ui/StatCard'
import Modal from '../../components/ui/Modal'

const STATUSES = ['ALL', 'OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED']
const UPDATABLE = ['IN_PROGRESS', 'RESOLVED', 'CLOSED', 'REJECTED']

export default function AdminTicketsPage() {
  const [tickets, setTickets]       = useState([])
  const [loading, setLoading]       = useState(true)
  const [filter, setFilter]         = useState('ALL')
  const [selected, setSelected]     = useState(null)
  const [detailModal, setDetailModal] = useState(false)
  const [newStatus, setNewStatus]   = useState('')
  const [notes, setNotes]           = useState('')
  const [rejectReason, setRejectReason] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const load = () => {
    setLoading(true)
    ticketService.getAll().then(r => setTickets(r.data)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const visible = filter === 'ALL' ? tickets : tickets.filter(t => t.status === filter)

  const counts = {
    total:      tickets.length,
    open:       tickets.filter(t => t.status === 'OPEN').length,
    inProgress: tickets.filter(t => t.status === 'IN_PROGRESS').length,
    resolved:   tickets.filter(t => t.status === 'RESOLVED').length,
  }

  const openDetail = (t) => {
    setSelected(t)
    setNewStatus(t.status)
    setNotes(t.resolutionNotes || '')
    setRejectReason(t.rejectReason || '')
    setDetailModal(true)
  }

  const handleUpdate = async () => {
    setSubmitting(true)
    try {
      await ticketService.updateStatus(selected.id, newStatus, notes || null, rejectReason || null)
      toast.success('Ticket updated')
      setDetailModal(false); load()
    } catch (e) { toast.error(getErrorMessage(e)) }
    finally { setSubmitting(false) }
  }

  const columns = [
    {
      key: 'description', label: 'Issue',
      render: t => (
        <div>
          <div style={{ fontWeight: 500, fontSize: 13, maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{t.description}</div>
          <div style={{ fontSize: 12, color: 'var(--color-text-3)' }}>{t.location} · {t.category?.replace(/_/g, ' ')}</div>
        </div>
      ),
    },
    {
      key: 'reporter', label: 'Reporter',
      render: t => <span style={{ fontSize: 13 }}>{t.user?.name}</span>,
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
      key: 'assignedTo', label: 'Assigned',
      render: t => t.assignedTo
        ? <span style={{ fontSize: 13, color: 'var(--color-success)' }}>{t.assignedTo.name}</span>
        : <span style={{ fontSize: 12, color: 'var(--color-text-3)' }}>Unassigned</span>,
    },
    {
      key: 'createdAt', label: 'Submitted',
      render: t => <span style={{ fontSize: 12, color: 'var(--color-text-3)', fontFamily: 'var(--font-mono)' }}>{formatDateTime(t.createdAt)}</span>,
    },
  ]

  return (
    <div style={{ maxWidth: 1100 }}>
      <PageHeader title="Ticket management" subtitle="View and update all maintenance and incident tickets" />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 28 }}>
        <StatCard label="Total tickets"  value={counts.total}      icon={Wrench}       color="var(--color-primary)" bg="var(--color-primary-s)" />
        <StatCard label="Open"           value={counts.open}       icon={AlertTriangle} color="var(--color-danger)"  bg="var(--color-danger-s)" />
        <StatCard label="In progress"    value={counts.inProgress} icon={UserCheck}    color="var(--color-warning)" bg="var(--color-warning-s)" />
        <StatCard label="Resolved"       value={counts.resolved}   icon={CheckCircle}  color="var(--color-success)" bg="var(--color-success-s)" />
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, flexWrap: 'wrap' }}>
        {STATUSES.map(s => (
          <button key={s} onClick={() => setFilter(s)} className="btn btn-sm" style={{
            background: filter === s ? 'var(--color-primary)' : 'var(--color-surface)',
            color:      filter === s ? '#fff' : 'var(--color-text-2)',
            border:     `1px solid ${filter === s ? 'var(--color-primary)' : 'var(--color-border)'}`,
          }}>
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      <DataTable columns={columns} rows={visible} loading={loading} emptyMessage="No tickets for this filter" onRowClick={openDetail} />

      {/* Detail / update modal */}
      <Modal open={detailModal} onClose={() => setDetailModal(false)} title="Ticket details" width={560}>
        {selected && (
          <>
            {/* Info */}
            <div style={{ background: 'var(--color-surface-2)', borderRadius: 'var(--radius-md)', padding: '14px 16px', marginBottom: 20, fontSize: 13 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                {[
                  ['Reporter',  selected.user?.name],
                  ['Location',  selected.location],
                  ['Category',  selected.category?.replace(/_/g, ' ')],
                  ['Priority',  selected.priority],
                ].map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize: 11, color: 'var(--color-text-3)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 2 }}>{k}</div>
                    <div style={{ fontWeight: 500 }}>{v}</div>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--color-text-3)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 4 }}>Description</div>
                <div style={{ lineHeight: 1.5 }}>{selected.description}</div>
              </div>
              {selected.attachments?.length > 0 && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: 11, color: 'var(--color-text-3)', textTransform: 'uppercase', letterSpacing: '.05em', marginBottom: 6 }}>Attachments</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {selected.attachments.map(a => (
                      <a key={a.id} href={`/api/files/${a.filePath}`} target="_blank" rel="noopener noreferrer"
                        style={{ fontSize: 12, color: 'var(--color-primary)', border: '1px solid var(--color-border)', padding: '3px 10px', borderRadius: 'var(--radius-sm)' }}>
                        {a.fileName}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Update form */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label className="form-label">Update status</label>
                <select className="form-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                  {UPDATABLE.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>

              {(newStatus === 'RESOLVED' || newStatus === 'CLOSED') && (
                <div className="form-group">
                  <label className="form-label">Resolution notes</label>
                  <textarea className="form-textarea" rows={3} placeholder="Describe how the issue was resolved…"
                    value={notes} onChange={e => setNotes(e.target.value)} />
                </div>
              )}

              {newStatus === 'REJECTED' && (
                <div className="form-group">
                  <label className="form-label">Rejection reason *</label>
                  <textarea className="form-textarea" rows={2} placeholder="Explain why this ticket is rejected…"
                    value={rejectReason} onChange={e => setRejectReason(e.target.value)} />
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button className="btn btn-outline" onClick={() => setDetailModal(false)}>Close</button>
                <button className="btn btn-primary" onClick={handleUpdate}
                  disabled={submitting || (newStatus === 'REJECTED' && !rejectReason.trim())}>
                  {submitting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Update ticket'}
                </button>
              </div>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
