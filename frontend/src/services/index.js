import api from './api'

// ── Module A – Resources ────────────────────────────────────────────
export const resourceService = {
  search: (params) => api.get('/resources', { params }),
  getById: (id) => api.get(`/resources/${id}`),
  create: (data) => api.post('/resources', data),
  update: (id, data) => api.put(`/resources/${id}`, data),
  delete: (id) => api.delete(`/resources/${id}`),
}

// ── Module B – Bookings ─────────────────────────────────────────────
export const bookingService = {
  getMyBookings: () => api.get('/bookings/me'),
  getAll: () => api.get('/bookings'),
  getById: (id) => api.get(`/bookings/${id}`),
  create: (data) => api.post('/bookings', data),
  review: (id, status, reason) =>
    api.patch(`/bookings/${id}/review`, { status, reason }),
  cancel: (id) => api.delete(`/bookings/${id}`),
}

// ── Module C – Tickets ──────────────────────────────────────────────
export const ticketService = {
  getMyTickets: () => api.get('/tickets/me'),
  getAll: () => api.get('/tickets'),
  getById: (id) => api.get(`/tickets/${id}`),
  create: (formData) =>
    api.post('/tickets', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  updateStatus: (id, status, resolutionNotes, rejectReason) =>
    api.patch(`/tickets/${id}/status`, { status, resolutionNotes, rejectReason }),
  assign: (id) => api.patch(`/tickets/${id}/assign`),
  getComments: (id) => api.get(`/tickets/${id}/comments`),
  addComment: (id, content) => api.post(`/tickets/${id}/comments`, { content }),
  editComment: (commentId, content) => api.patch(`/comments/${commentId}`, { content }),
  deleteComment: (commentId) => api.delete(`/comments/${commentId}`),
}

// ── Module D – Notifications ────────────────────────────────────────
export const notificationService = {
  getAll: () => api.get('/notifications'),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
}

// ── Module E – Auth ─────────────────────────────────────────────────
export const authService = {
  getMe: () => api.get('/auth/me'),
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  initiateGoogleLogin: () => {
    // Must hit the Spring backend OAuth endpoint (Vite only proxies `/api`).
    window.location.href = 'http://localhost:8080/oauth2/authorization/google'
  },
}
