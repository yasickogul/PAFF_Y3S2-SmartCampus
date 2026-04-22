import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { resourceService, bookingService } from '../services'
import { getErrorMessage } from '../utils/helpers'

export default function NewBookingPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [resources, setResources] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    resourceId: params.get('resourceId') || '',
    bookingDate: '',
    startTime: '',
    endTime: '',
    purpose: '',
    expectedAttendees: '',
  })

  useEffect(() => {
    resourceService.search({ status: 'ACTIVE' })
      .then(r => setResources(r.data))
  }, [])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.resourceId) return toast.error('Please select a resource')
    if (form.startTime >= form.endTime) return toast.error('End time must be after start time')

    setSubmitting(true)
    try {
      await bookingService.create({
        resource: { id: form.resourceId },
        bookingDate: form.bookingDate,
        startTime: form.startTime,
        endTime: form.endTime,
        purpose: form.purpose,
        expectedAttendees: form.expectedAttendees ? parseInt(form.expectedAttendees) : null,
      })
      toast.success('Booking request submitted!')
      navigate('/bookings')
    } catch (e) {
      toast.error(getErrorMessage(e))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div style={{ maxWidth: 560 }}>
      <h1 style={{ fontSize: 22, fontWeight: 600, marginBottom: 24 }}>New booking</h1>

      <div className="card" style={{ padding: 28 }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

          <div className="form-group">
            <label className="form-label">Resource *</label>
            <select className="form-select" required value={form.resourceId} onChange={e => set('resourceId', e.target.value)}>
              <option value="">Select a resource</option>
              {resources.map(r => (
                <option key={r.id} value={r.id}>{r.name} — {r.location}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Date *</label>
            <input className="form-input" type="date" required
              min={new Date().toISOString().split('T')[0]}
              value={form.bookingDate}
              onChange={e => set('bookingDate', e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Start time *</label>
              <input className="form-input" type="time" required
                value={form.startTime} onChange={e => set('startTime', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">End time *</label>
              <input className="form-input" type="time" required
                value={form.endTime} onChange={e => set('endTime', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Purpose *</label>
            <input className="form-input" required placeholder="e.g. CS Project meeting"
              value={form.purpose} onChange={e => set('purpose', e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">Expected attendees</label>
            <input className="form-input" type="number" min={1} placeholder="Optional"
              value={form.expectedAttendees} onChange={e => set('expectedAttendees', e.target.value)} />
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" className="btn btn-outline" onClick={() => navigate(-1)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Submit request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
