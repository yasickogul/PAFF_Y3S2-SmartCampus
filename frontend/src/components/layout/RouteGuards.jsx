import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

/** Redirects unauthenticated users to /login */
export function PrivateRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) return (
    <div className="page-loader">
      <div className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  )

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }
  return children
}

/** Redirects non-admins to /dashboard */
export function AdminRoute({ children }) {
  const { isAdmin, loading } = useAuth()

  if (loading) return (
    <div className="page-loader">
      <div className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  )

  if (!isAdmin) return <Navigate to="/dashboard" replace />
  return children
}

/** Redirects non-technicians/admins to /dashboard */
export function TechnicianRoute({ children }) {
  const { isAdmin, isTechnician, loading } = useAuth()

  if (loading) return (
    <div className="page-loader">
      <div className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  )

  if (!isAdmin && !isTechnician) return <Navigate to="/dashboard" replace />
  return children
}

/** Redirects authenticated users away from /login */
export function PublicOnlyRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()

  if (loading) return (
    <div className="page-loader">
      <div className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  )

  if (isAuthenticated) return <Navigate to="/dashboard" replace />
  return children
}
