import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Send, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { ticketService } from '../services'
import { useAuth } from '../context/AuthContext'
import { formatDateTime, ticketStatusBadge, priorityBadge, getErrorMessage } from '../utils/helpers'

export default function TicketDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const [ticket, setTicket]     = useState(null)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading]   = useState(true)
  const [posting, setPosting]   = useState(false)

  const load = () => {
    Promise.all([
      ticketService.getById(id),
      ticketService.getComments(id),
    ]).then(([t, c]) => {
      setTicket(t.data)
      setComments(c.data)
    }).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [id])

  const handleAddComment = async (e) => {
    e.preventDefault()
    if (!newComment.trim()) return
    setPosting(true)
    try {
      await ticketService.addComment(id, newComment.trim())
      setNewComment('')
      load()
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally { setPosting(false) }
  }

  const handleDeleteComment = async (cid) => {
    if (!confirm('Delete this comment?')) return
    try {
      await ticketService.deleteComment(cid)
      setComments(prev => prev.filter(c => c.id !== cid))
    } catch (e) { toast.error(getErrorMessage(e)) }
  }

  if (loading) return <div className="page-loader"><div className="spinner" style={{ width: 28, height: 28 }} /></div>
  if (!ticket) return <p>Ticket not found.</p>

  return (
    <div style={{ maxWidth: 700 }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <span className={`badge ${priorityBadge[ticket.priority]}`}>{ticket.priority}</span>
          <span className={`badge ${ticketStatusBadge[ticket.status]}`}>{ticket.status}</span>
          <span className="badge badge-neutral">{ticket.category?.replace(/_/g, ' ')}</span>
        </div>
        <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>{ticket.description}</h1>
        <p style={{ fontSize: 13, color: 'var(--color-text-3)' }}>
          {ticket.location} · Submitted {formatDateTime(ticket.createdAt)}
        </p>
      </div>

      {/* Details card */}
      <div className="card" style={{ padding: 20, marginBottom: 20 }}>
        {ticket.assignedTo && (
          <p style={{ fontSize: 13, marginBottom: 8 }}>
            <span style={{ color: 'var(--color-text-3)' }}>Assigned to:</span>{' '}
            <strong>{ticket.assignedTo.name}</strong>
          </p>
        )}
        {ticket.resolutionNotes && (
          <div style={{ background: 'var(--color-success-s)', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: 13 }}>
            <p style={{ fontWeight: 500, color: 'var(--color-success)', marginBottom: 4 }}>Resolution notes</p>
            <p style={{ color: 'var(--color-text)' }}>{ticket.resolutionNotes}</p>
          </div>
        )}
        {ticket.rejectReason && (
          <div style={{ background: 'var(--color-danger-s)', borderRadius: 'var(--radius-md)', padding: '10px 14px', fontSize: 13 }}>
            <p style={{ fontWeight: 500, color: 'var(--color-danger)', marginBottom: 4 }}>Rejection reason</p>
            <p>{ticket.rejectReason}</p>
          </div>
        )}
        {/* Attachments */}
        {ticket.attachments?.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <p style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Attachments</p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {ticket.attachments.map(a => (
                <a key={a.id} href={`/api/files/${a.filePath}`} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: 12, color: 'var(--color-primary)', border: '1px solid var(--color-border)', padding: '4px 10px', borderRadius: 'var(--radius-sm)' }}>
                  {a.fileName}
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Comments */}
      <div className="card" style={{ padding: 20 }}>
        <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16 }}>
          Comments ({comments.length})
        </h2>

        {comments.length === 0
          ? <p style={{ fontSize: 13, color: 'var(--color-text-3)', marginBottom: 16 }}>No comments yet.</p>
          : comments.map(c => (
            <div key={c.id} style={{ marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid var(--color-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 500 }}>{c.user?.name}</span>
                  <span style={{ fontSize: 12, color: 'var(--color-text-3)' }}>{formatDateTime(c.createdAt)}</span>
                </div>
                {c.user?.id === user?.id && (
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm btn-outline" style={{ padding: '3px 8px' }}
                      onClick={() => { const txt = prompt('Edit comment:', c.content); if (txt) ticketService.editComment(c.id, txt).then(load) }}>
                      <Pencil size={12} />
                    </button>
                    <button className="btn btn-sm btn-danger" style={{ padding: '3px 8px' }}
                      onClick={() => handleDeleteComment(c.id)}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
              </div>
              <p style={{ fontSize: 14, color: 'var(--color-text)' }}>{c.content}</p>
            </div>
          ))
        }

        {/* Add comment */}
        <form onSubmit={handleAddComment} style={{ display: 'flex', gap: 10 }}>
          <input className="form-input" style={{ flex: 1 }}
            placeholder="Add a comment…"
            value={newComment}
            onChange={e => setNewComment(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={posting || !newComment.trim()}>
            <Send size={14} />
          </button>
        </form>
      </div>
    </div>
  )
}
