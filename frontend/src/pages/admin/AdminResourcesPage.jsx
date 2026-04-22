import { useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, Building2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { resourceService } from '../../services'
import { getErrorMessage } from '../../utils/helpers'
import PageHeader from '../../components/ui/PageHeader'
import DataTable from '../../components/ui/DataTable'
import StatCard from '../../components/ui/StatCard'
import Modal from '../../components/ui/Modal'
import ConfirmDialog from '../../components/ui/ConfirmDialog'

const TYPES    = ['LECTURE_HALL', 'LAB', 'MEETING_ROOM', 'EQUIPMENT']
const STATUSES = ['ACTIVE', 'OUT_OF_SERVICE']
const EMPTY_FORM = { name: '', type: 'LAB', capacity: '', location: '', description: '', status: 'ACTIVE' }

export default function AdminResourcesPage() {
  const [resources, setResources]   = useState([])
  const [loading, setLoading]       = useState(true)
  const [formModal, setFormModal]   = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [editing, setEditing]       = useState(null)
  const [form, setForm]             = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)

  const load = () => {
    setLoading(true)
    resourceService.search({}).then(r => setResources(r.data)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setFormModal(true) }
  const openEdit   = (r) => { setEditing(r); setForm({ name: r.name, type: r.type, capacity: r.capacity ?? '', location: r.location, description: r.description ?? '', status: r.status }); setFormModal(true) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    const payload = { ...form, capacity: form.capacity ? parseInt(form.capacity) : null }
    try {
      if (editing) {
        await resourceService.update(editing.id, payload)
        toast.success('Resource updated')
      } else {
        await resourceService.create(payload)
        toast.success('Resource created')
      }
      setFormModal(false); load()
    } catch (e) { toast.error(getErrorMessage(e)) }
    finally { setSubmitting(false) }
  }

  const handleDelete = async () => {
    try {
      await resourceService.delete(deleteTarget.id)
      toast.success('Resource deleted')
      load()
    } catch (e) { toast.error(getErrorMessage(e)) }
  }

  const counts = {
    total:  resources.length,
    active: resources.filter(r => r.status === 'ACTIVE').length,
    oos:    resources.filter(r => r.status === 'OUT_OF_SERVICE').length,
  }

  const columns = [
    {
      key: 'name', label: 'Resource',
      render: r => (
        <div>
          <div style={{ fontWeight: 500, fontSize: 13 }}>{r.name}</div>
          <div style={{ fontSize: 12, color: 'var(--color-text-3)' }}>{r.location}</div>
        </div>
      ),
    },
    {
      key: 'type', label: 'Type',
      render: r => <span style={{ fontSize: 13, color: 'var(--color-text-2)' }}>{r.type?.replace(/_/g, ' ')}</span>,
    },
    {
      key: 'capacity', label: 'Capacity',
      render: r => <span style={{ fontSize: 13 }}>{r.capacity ?? '—'}</span>,
    },
    {
      key: 'status', label: 'Status',
      render: r => (
        <span className={`badge ${r.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
          {r.status}
        </span>
      ),
    },
    {
      key: 'actions', label: '',
      render: r => (
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="btn btn-sm btn-outline" onClick={e => { e.stopPropagation(); openEdit(r) }}>
            <Pencil size={13} />
          </button>
          <button className="btn btn-sm btn-danger" onClick={e => { e.stopPropagation(); setDeleteTarget(r) }}>
            <Trash2 size={13} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div style={{ maxWidth: 960 }}>
      <PageHeader
        title="Resource management"
        subtitle="Add, edit, or remove bookable facilities and equipment"
        action={
          <button className="btn btn-primary" onClick={openCreate}>
            <Plus size={15} /> Add resource
          </button>
        }
      />

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 28 }}>
        <StatCard label="Total resources"    value={counts.total}  icon={Building2} color="var(--color-primary)" bg="var(--color-primary-s)" />
        <StatCard label="Active"             value={counts.active}                  color="var(--color-success)" bg="var(--color-success-s)" />
        <StatCard label="Out of service"     value={counts.oos}                     color="var(--color-danger)"  bg="var(--color-danger-s)" />
      </div>

      <DataTable columns={columns} rows={resources} loading={loading} emptyMessage="No resources yet — add one above" />

      {/* Create / Edit modal */}
      <Modal open={formModal} onClose={() => setFormModal(false)} title={editing ? 'Edit resource' : 'Add resource'} width={520}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="form-group">
            <label className="form-label">Name *</label>
            <input className="form-input" required placeholder="e.g. Lab A – Block 3"
              value={form.name} onChange={e => set('name', e.target.value)} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Type *</label>
              <select className="form-select" required value={form.type} onChange={e => set('type', e.target.value)}>
                {TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status *</label>
              <select className="form-select" required value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 14 }}>
            <div className="form-group">
              <label className="form-label">Location *</label>
              <input className="form-input" required placeholder="e.g. Block A, Floor 2"
                value={form.location} onChange={e => set('location', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Capacity</label>
              <input className="form-input" type="number" min={1} placeholder="—"
                value={form.capacity} onChange={e => set('capacity', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea className="form-textarea" rows={2} placeholder="Optional notes about this resource"
              value={form.description} onChange={e => set('description', e.target.value)} />
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" className="btn btn-outline" onClick={() => setFormModal(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? <span className="spinner" style={{ width: 14, height: 14 }} /> : (editing ? 'Save changes' : 'Create resource')}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete resource"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        danger
      />
    </div>
  )
}
