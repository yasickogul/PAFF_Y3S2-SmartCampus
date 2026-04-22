import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import { PrivateRoute, AdminRoute, TechnicianRoute, PublicOnlyRoute } from './components/layout/RouteGuards'
import AppLayout from './components/layout/AppLayout'

// Auth
import LoginPage        from './pages/auth/LoginPage'
import OAuthCallbackPage from './pages/auth/OAuthCallbackPage'

// Main pages
import DashboardPage     from './pages/DashboardPage'
import ResourcesPage     from './pages/ResourcesPage'
import ResourceDetailPage from './pages/ResourceDetailPage'
import BookingsPage      from './pages/BookingsPage'
import NewBookingPage    from './pages/NewBookingPage'
import TicketsPage       from './pages/TicketsPage'
import TechnicianTicketsPage from './pages/TechnicianTicketsPage'
import NewTicketPage     from './pages/NewTicketPage'
import TicketDetailPage  from './pages/TicketDetailPage'
import NotificationsPage from './pages/NotificationsPage'

// Admin pages
import AdminResourcesPage from './pages/admin/AdminResourcesPage'
import AdminBookingsPage  from './pages/admin/AdminBookingsPage'
import AdminTicketsPage   from './pages/admin/AdminTicketsPage'
import AdminUsersPage     from './pages/admin/AdminUsersPage'

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <Routes>
          {/* ── Public ──────────────────────────────────────────────── */}
          <Route path="/login" element={
            <PublicOnlyRoute><LoginPage /></PublicOnlyRoute>
          } />
          <Route path="/auth/callback" element={<OAuthCallbackPage />} />

          {/* ── Authenticated (with sidebar layout) ─────────────────── */}
          <Route element={<PrivateRoute><AppLayout /></PrivateRoute>}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard"    element={<DashboardPage />} />

            {/* Module A – Resources */}
            <Route path="/resources"        element={<ResourcesPage />} />
            <Route path="/resources/:id"    element={<ResourceDetailPage />} />

            {/* Module B – Bookings */}
            <Route path="/bookings"         element={<BookingsPage />} />
            <Route path="/bookings/new"     element={<NewBookingPage />} />

            {/* Module C – Tickets */}
            <Route path="/tickets"          element={<TicketsPage />} />
            <Route path="/technician/tickets" element={<TechnicianRoute><TechnicianTicketsPage /></TechnicianRoute>} />
            <Route path="/tickets/new"      element={<NewTicketPage />} />
            <Route path="/tickets/:id"      element={<TicketDetailPage />} />

            {/* Module D – Notifications */}
            <Route path="/notifications"    element={<NotificationsPage />} />

            {/* Admin routes */}
            <Route path="/admin/resources"  element={<AdminRoute><AdminResourcesPage /></AdminRoute>} />
            <Route path="/admin/bookings"   element={<AdminRoute><AdminBookingsPage /></AdminRoute>} />
            <Route path="/admin/tickets"    element={<AdminRoute><AdminTicketsPage /></AdminRoute>} />
            <Route path="/admin/users"      element={<AdminRoute><AdminUsersPage /></AdminRoute>} />
          </Route>

          {/* ── Fallback ─────────────────────────────────────────────── */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </NotificationProvider>
    </AuthProvider>
  )
}
