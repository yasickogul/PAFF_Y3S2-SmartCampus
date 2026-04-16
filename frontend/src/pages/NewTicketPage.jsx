import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Paperclip, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { ticketService, resourceService } from '../services'
import { getErrorMessage } from '../utils/helpers'

const CATEGORIES = ['ELECTRICAL','PLUMBING','IT_EQUIPMENT','FURNITURE','CLEANING','SECURITY','OTHER']
const PRIORITIES  = ['LOW','MEDIUM','HIGH','CRITICAL']

export default function NewTicketPage() {
  const navigate = useNavigate()
  const [resources, setResources] = useState([])
  const [files, setFiles]         = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    resourceId: '', location: '', category: '', description: '',
    priority: 'MEDIUM', contactDetails: '',
  })

  useEffect(() => {
    resourceService.search({}).then(r => setResources(r.data))
  }, [])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files)
    if (files.length + selected.length > 3) {
      toast.error('Maximum 3 attachments allowed')
      return
    }
    setFiles(prev => [...prev, ...selected])
    e.target.value = ''
  }

  const removeFile = (i) => setFiles(prev => prev.filter((_, idx) => idx !== i))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const fd = new FormData()
      const ticketBlob = new Blob([JSON.stringify({
        resource: form.resourceId ? { id: form.resourceId } : null,
        location: form.location,
        category: form.category,
        description: form.description,
        priority: form.priority,
        contactDetails: form.contactDetails,
      })], { type: 'application/json' })
      fd.append('ticket', ticketBlob)
      files.forEach(f => fd.append('files', f))

      await ticketService.create(fd)
      toast.success('Ticket submitted!')
      navigate('/tickets')
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: 560 }}>
      <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 24 }}>Report incident</h1>

      <div className="card" style={{ padding: 28 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

          <div className="form-group">
            <label className="form-label">Related resource (optional)</label>
            <select className="form-select" value={form.resourceId} onChange={e => set('resourceId', e.target.value)}>
              <option value="">None / general location</option>
              {resources.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Location *</label>
            <input className="form-input" required placeholder="e.g. Lab B, Block 3"
              value={form.location} onChange={e => set('location', e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select className="form-select" required value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="">Select</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Priority *</label>
              <select className="form-select" required value={form.priority} onChange={e => set('priority', e.target.value)}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description *</label>
            <textarea className="form-textarea" required rows={4}
              placeholder="Describe the issue in detail…"
              value={form.description} onChange={e => set('description', e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Contact details</label>
            <input className="form-input" placeholder="Phone or email for follow-up"
              value={form.contactDetails} onChange={e => set('contactDetails', e.target.value)} />
          </div>

          {/* Attachments */}
          <div className="form-group">
            <label className="form-label">Attachments (max 3 images)</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {files.map((f, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: 'var(--color-surface-2)', borderRadius: 'var(--radius-sm)', fontSize: 13 }}>
                  <Paperclip size={13} color="var(--color-text-3)" />
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span>
                  <button type="button" onClick={() => removeFile(i)} style={{ background: 'none', border: 'none', color: 'var(--color-text-3)', padding: 2 }}>
                    <X size={14} />
                  </button>
                </div>
              ))}
              {files.length < 3 && (
                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer', alignSelf: 'flex-start' }}>
                  <Paperclip size={13} /> Add image
                  <input type="file" accept="image/*" multiple hidden onChange={handleFileChange} />
                </label>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Submit ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
