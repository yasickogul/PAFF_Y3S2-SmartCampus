import { useEffect, useState } from 'react'
import { Users, ShieldCheck, Wrench, User } from 'lucide-react'
import toast from 'react-hot-toast'
import api from '../../services/api'
import { formatDate, getErrorMessage } from '../../utils/helpers'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import StatCard from '../../components/ui/StatCard'
import Modal from '../../components/ui/Modal'

const ROLES = ['USER', 'TECHNICIAN', 'ADMIN']

const ROLE_BADGE = {
  ADMIN:      { bg: 'var(--color-danger-s)',   color: 'var(--color-danger)',   label: 'Admin' },
  TECHNICIAN: { bg: 'var(--color-warning-s)',  color: 'var(--color-warning)',  label: 'Technician' },
  USER:       { bg: 'var(--color-surface-2)',  color: 'var(--color-text-2)',   label: 'User' },
}

export default function AdminUsersPage() {
  const [users, setUsers]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [roleModal, setRoleModal] = useState(false)
  const [selected, setSelected]   = useState(null)
  const [newRole, setNewRole]     = useState('USER')
  const [submitting, setSubmitting] = useState(false)

  const load = () => {
    setLoading(true)
    // GET /api/admin/users — implement this endpoint in UserController (Member 4)
    api.get('/admin/users').then(r => setUsers(r.data)).catch(() => setUsers([])).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const visible = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  )

  const counts = {
    total:      users.length,
    admins:     users.filter(u => u.role === 'ADMIN').length,
    technicians: users.filter(u => u.role === 'TECHNICIAN').length,
    regular:    users.filter(u => u.role === 'USER').length,
  }

  const openRoleModal = (u) => { setSelected(u); setNewRole(u.role); setRoleModal(true) }

  const handleRoleChange = async () => {
    setSubmitting(true)
    try {
      // PATCH /api/admin/users/:id/role — implement in UserController (Member 4)
      await api.patch(`/admin/users/${selected.id}/role`, { role: newRole })
      toast.success(`Role updated to ${newRole}`)
      setRoleModal(false); load()
    } catch (e) { toast.error(getErrorMessage(e)) }
    finally { setSubmitting(false) }
  }

  const columns = [
    {
      key: 'name', label: 'User',
      render: u => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {u.avatarUrl
            ? <img src={u.avatarUrl} style={{ width: 30, height: 30, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} alt="" />
            : <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--color-primary-s)', display: 'grid', placeItems: 'center', flexShrink: 0, fontSize: 12, fontWeight: 600, color: 'var(--color-primary)' }}>
                {u.name?.[0]}
              </div>
          }
          <div>
            <div style={{ fontWeight: 500, fontSize: 13 }}>{u.name}</div>
            <div style={{ fontSize: 12, color: 'var(--color-text-3)' }}>{u.email}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'role', label: 'Role',
      render: u => {
        const { bg, color, label } = ROLE_BADGE[u.role] || ROLE_BADGE.USER
        return <span style={{ background: bg, color, borderRadius: 99, padding: '2px 10px', fontSize: 12, fontWeight: 500 }}>{label}</span>
      },
    },
    {
      key: 'oauthProvider', label: 'Provider',
      render: u => <span style={{ fontSize: 13, color: 'var(--color-text-3)', textTransform: 'capitalize' }}>{u.oauthProvider || '—'}</span>,
    },
    {
      key: 'createdAt', label: 'Joined',
      render: u => <span style={{ fontSize: 12, color: 'var(--color-text-3)', fontFamily: 'var(--font-mono)' }}>{formatDate(u.createdAt)}</span>,
    },
    {
      key: 'actions', label: '',
      render: u => (
        <button className="btn btn-sm btn-outline" onClick={e => { e.stopPropagation(); openRoleModal(u) }}>
          Change role
        </button>
      ),
    },
  ]

  return (
    <div style={{ maxWidth: 960 }}>
      <PageHeader title="User management" subtitle="View all registered users and manage their roles" />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 28 }}>
        <StatCard label="Total users"   value={counts.total}       icon={Users}       color="var(--color-primary)" bg="var(--color-primary-s)" />
        <StatCard label="Admins"        value={counts.admins}      icon={ShieldCheck} color="var(--color-danger)"  bg="var(--color-danger-s)" />
        <StatCard label="Technicians"   value={counts.technicians} icon={Wrench}      color="var(--color-warning)" bg="var(--color-warning-s)" />
        <StatCard label="Regular users" value={counts.regular}     icon={User}        color="var(--color-text-2)"  bg="var(--color-surface-2)" />
      </div>

      {/* Search */}
      <div style={{ marginBottom: 16 }}>
        <input className="form-input" placeholder="Search by name or email…"
          value={search} onChange={e => setSearch(e.target.value)}
          style={{ maxWidth: 360 }}
        />
      </div>

      <DataTable columns={columns} rows={visible} loading={loading} emptyMessage="No users found" />

      {/* Role change modal */}
      <Modal open={roleModal} onClose={() => setRoleModal(false)} title="Change user role" width={400}>
        {selected && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, padding: '12px 14px', background: 'var(--color-surface-2)', borderRadius: 'var(--radius-md)' }}>
              {selected.avatarUrl
                ? <img src={selected.avatarUrl} style={{ width: 38, height: 38, borderRadius: '50%', objectFit: 'cover' }} alt="" />
                : <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'var(--color-primary-s)', display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 600, color: 'var(--color-primary)' }}>
                    {selected.name?.[0]}
                  </div>
              }
              <div>
                <div style={{ fontWeight: 500 }}>{selected.name}</div>
                <div style={{ fontSize: 13, color: 'var(--color-text-3)' }}>{selected.email}</div>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 20 }}>
              <label className="form-label">New role</label>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {ROLES.map(r => {
                  const { bg, color, label } = ROLE_BADGE[r]
                  return (
                    <label key={r} style={{
                      display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px',
                      borderRadius: 'var(--radius-md)', cursor: 'pointer',
                      border: `2px solid ${newRole === r ? color : 'var(--color-border)'}`,
                      background: newRole === r ? bg : 'transparent',
                      transition: 'all .12s',
                    }}>
                      <input type="radio" name="role" value={r} checked={newRole === r} onChange={() => setNewRole(r)} style={{ accentColor: color }} />
                      <div>
                        <div style={{ fontWeight: 500, fontSize: 14, color: newRole === r ? color : 'var(--color-text)' }}>{label}</div>
                        <div style={{ fontSize: 12, color: 'var(--color-text-3)' }}>
                          {r === 'USER' && 'Can browse, book resources, and raise tickets'}
                          {r === 'TECHNICIAN' && 'Can be assigned to tickets and update their status'}
                          {r === 'ADMIN' && 'Full access: manage resources, users, and reviews'}
                        </div>
                      </div>
                    </label>
                  )
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => setRoleModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleRoleChange}
                disabled={submitting || newRole === selected.role}>
                {submitting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Save role'}
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  )
}
