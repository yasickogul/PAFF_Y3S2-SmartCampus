import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { notificationService } from '../services/notificationService'
import { useAuth } from './AuthContext'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [unreadCount, setUnreadCount] = useState(0)
  const [notifications, setNotifications] = useState([])

  const fetchUnread = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const { data } = await notificationService.getUnreadCount()
      setUnreadCount(data.count)
    } catch (_) {}
  }, [isAuthenticated])

  const fetchAll = useCallback(async () => {
    if (!isAuthenticated) return
    try {
      const { data } = await notificationService.getAll()
      setNotifications(data)
      setUnreadCount(data.filter(n => !n.read).length)
    } catch (_) {}
  }, [isAuthenticated])

  const markRead = useCallback(async (id) => {
    await notificationService.markRead(id)
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    )
    setUnreadCount(prev => Math.max(0, prev - 1))
  }, [])

  const markAllRead = useCallback(async () => {
    await notificationService.markAllRead()
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    setUnreadCount(0)
  }, [])

  // Poll for new notifications every 30 seconds
  useEffect(() => {
    if (!isAuthenticated) return
    fetchUnread()
    const interval = setInterval(fetchUnread, 30_000)
    return () => clearInterval(interval)
  }, [isAuthenticated, fetchUnread])

  return (
    <NotificationContext.Provider value={{
      unreadCount, notifications,
      fetchAll, markRead, markAllRead,
    }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider')
  return ctx
}
