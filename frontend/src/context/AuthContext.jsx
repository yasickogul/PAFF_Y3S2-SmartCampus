import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import api from '../services/api'
import { authService } from '../services'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null)
  const [token, setToken]     = useState(() => sessionStorage.getItem('sc_token'))
  const [loading, setLoading] = useState(true)

  const setSession = useCallback((nextToken, nextUser) => {
    if (nextToken) {
      sessionStorage.setItem('sc_token', nextToken)
      setToken(nextToken)
    } else {
      sessionStorage.removeItem('sc_token')
      setToken(null)
    }
    setUser(nextUser || null)
  }, [])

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
    setSession(newToken, null)
  }, [setSession])

  const login = useCallback(async (payload) => {
    const res = await authService.login(payload)
    setSession(res.data.token, res.data.user)
    return res.data.user
  }, [setSession])

  const signup = useCallback(async (payload) => {
    const res = await authService.signup(payload)
    setSession(res.data.token, res.data.user)
    return res.data.user
  }, [setSession])

  const logout = useCallback(() => {
    setSession(null, null)
  }, [setSession])

  const isAdmin       = user?.role === 'ADMIN'
  const isTechnician  = user?.role === 'TECHNICIAN'
  const isAuthenticated = !!user

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      isAuthenticated, isAdmin, isTechnician,
      handleOAuthCallback, login, signup, logout,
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
