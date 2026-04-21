import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [token, setToken]     = useState(() => sessionStorage.getItem('sc_token'))
  const [loading, setLoading] = useState(true)

  // Fetch /api/auth/me whenever token changes
  useEffect(() => {
    if (!token) { setLoading(false); return }

    api.get('/auth/me')
      .then(res => setUser(res.data))
      .catch(() => {
        sessionStorage.removeItem('sc_token')
        setToken(null)
        setUser(null)
      })
      .finally(() => setLoading(false))
  }, [token])

  // Called from /auth/callback page after OAuth redirect
  const handleOAuthCallback = useCallback((newToken) => {
    sessionStorage.setItem('sc_token', newToken)
    setToken(newToken)
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem('sc_token')
    setToken(null)
    setUser(null)
  }, [])

  const isAdmin       = user?.role === 'ADMIN'
  const isTechnician  = user?.role === 'TECHNICIAN'
  const isAuthenticated = !!user

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      isAuthenticated, isAdmin, isTechnician,
      handleOAuthCallback, logout,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
