import { format, formatDistanceToNow } from 'date-fns'

export const formatDate = (d) =>
  d ? format(new Date(d), 'dd MMM yyyy') : '—'

export const formatDateTime = (d) =>
  d ? format(new Date(d), 'dd MMM yyyy, HH:mm') : '—'

export const fromNow = (d) =>
  d ? formatDistanceToNow(new Date(d), { addSuffix: true }) : '—'

export const formatTime = (t) => {
  if (!t) return '—'
  const [h, m] = t.split(':')
  const hour = parseInt(h)
  return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`
}

// ── Status → badge class mappings ──────────────────────────────────
export const bookingStatusBadge = {
  PENDING:   'badge-warning',
  APPROVED:  'badge-success',
  REJECTED:  'badge-danger',
  CANCELLED: 'badge-neutral',
}

export const ticketStatusBadge = {
  OPEN:        'badge-info',
  IN_PROGRESS: 'badge-warning',
  RESOLVED:    'badge-success',
  CLOSED:      'badge-neutral',
  REJECTED:    'badge-danger',
}

export const priorityBadge = {
  LOW:      'badge-neutral',
  MEDIUM:   'badge-info',
  HIGH:     'badge-warning',
  CRITICAL: 'badge-danger',
}

// ── Extract user-friendly error message from Axios error ────────────
export const getErrorMessage = (err) =>
  err?.response?.data?.message
  || err?.response?.data?.error
  || err?.message
  || 'Something went wrong'
