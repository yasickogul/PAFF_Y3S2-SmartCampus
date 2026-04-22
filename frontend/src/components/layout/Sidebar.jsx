import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Building2, CalendarDays, Wrench,
  Bell, Users, LogOut, ChevronRight,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import styles from './Sidebar.module.css'

const navItems = [
  { to: '/dashboard',  label: 'Dashboard',  icon: LayoutDashboard },
  { to: '/resources',  label: 'Resources',  icon: Building2 },
  { to: '/bookings',   label: 'Bookings',   icon: CalendarDays },
  { to: '/tickets',    label: 'My tickets', icon: Wrench },
]

const adminItems = [
  { to: '/admin/resources', label: 'Manage resources', icon: Building2 },
  { to: '/admin/bookings',  label: 'Review bookings',  icon: CalendarDays },
  { to: '/admin/tickets',   label: 'All tickets',      icon: Wrench },
  { to: '/admin/users',     label: 'Users',            icon: Users },
]

export default function Sidebar() {
  const { user, isAdmin, isTechnician, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <aside className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.logo}>
        <span className={styles.logoMark}>SC</span>
        <span className={styles.logoText}>Smart Campus</span>
      </div>

      {/* Main nav */}
      <nav className={styles.nav}>
        <span className={styles.navSection}>Main</span>
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to} to={to}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`}
          >
            <Icon size={16} />
            <span>{label}</span>
          </NavLink>
        ))}
        {isTechnician && (
          <NavLink
            to="/technician/tickets"
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`}
          >
            <Wrench size={16} />
            <span>Technician queue</span>
          </NavLink>
        )}

        {/* Notifications */}
        <NavLink
          to="/notifications"
          className={({ isActive }) =>
            `${styles.navItem} ${isActive ? styles.active : ''}`}
        >
          <Bell size={16} />
          <span>Notifications</span>
          {unreadCount > 0 && (
            <span className={styles.badge}>{unreadCount > 99 ? '99+' : unreadCount}</span>
          )}
        </NavLink>

        {/* Admin section */}
        {isAdmin && (
          <>
            <span className={styles.navSection} style={{ marginTop: 16 }}>Admin</span>
            {adminItems.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to} to={to}
                className={({ isActive }) =>
                  `${styles.navItem} ${isActive ? styles.active : ''}`}
              >
                <Icon size={16} />
                <span>{label}</span>
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* User footer */}
      <div className={styles.footer}>
        <div className={styles.userInfo}>
          {user?.avatar
            ? <img src={user.avatar} className={styles.avatar} alt="avatar" />
            : <div className={styles.avatarFallback}>{user?.name?.[0]}</div>
          }
          <div className={styles.userMeta}>
            <span className={styles.userName}>{user?.name}</span>
            <span className={styles.userRole}>{user?.role}</span>
          </div>
        </div>
        <button className={styles.logoutBtn} onClick={handleLogout} title="Sign out">
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  )
}
