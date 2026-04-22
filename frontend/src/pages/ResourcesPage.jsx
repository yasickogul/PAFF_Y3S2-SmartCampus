import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, SlidersHorizontal, Building2 } from 'lucide-react'
import { resourceService } from '../services'

const TYPES    = ['', 'LECTURE_HALL', 'LAB', 'MEETING_ROOM', 'EQUIPMENT']
const STATUSES = ['', 'ACTIVE', 'OUT_OF_SERVICE']

export default function ResourcesPage() {
  const [resources, setResources] = useState([])
  const [loading, setLoading]     = useState(true)
  const [filters, setFilters]     = useState({ type: '', status: 'ACTIVE', location: '', minCapacity: '' })

  const load = () => {
    setLoading(true)
    const params = {}
    if (filters.type)        params.type        = filters.type
    if (filters.status)      params.status      = filters.status
    if (filters.location)    params.location    = filters.location
    if (filters.minCapacity) params.minCapacity = filters.minCapacity

    resourceService.search(params)
      .then(r => setResources(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const set = (k, v) => setFilters(f => ({ ...f, [k]: v }))

  return (
    <div style={{ maxWidth: 900 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 600 }}>Resources</h1>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: 16, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div className="form-group" style={{ flex: '1 1 180px' }}>
          <label className="form-label">Search location</label>
          <div style={{ position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-3)' }} />
            <input className="form-input" style={{ paddingLeft: 30 }}
              placeholder="e.g. Block A"
              value={filters.location}
              onChange={e => set('location', e.target.value)}
            />
          </div>
        </div>
        <div className="form-group" style={{ flex: '0 1 160px' }}>
          <label className="form-label">Type</label>
          <select className="form-select" value={filters.type} onChange={e => set('type', e.target.value)}>
            {TYPES.map(t => <option key={t} value={t}>{t || 'All types'}</option>)}
          </select>
        </div>
        <div className="form-group" style={{ flex: '0 1 160px' }}>
          <label className="form-label">Status</label>
          <select className="form-select" value={filters.status} onChange={e => set('status', e.target.value)}>
            {STATUSES.map(s => <option key={s} value={s}>{s || 'All'}</option>)}
          </select>
        </div>
        <div className="form-group" style={{ flex: '0 1 120px' }}>
          <label className="form-label">Min capacity</label>
          <input className="form-input" type="number" min={1} placeholder="Any"
            value={filters.minCapacity}
            onChange={e => set('minCapacity', e.target.value)}
          />
        </div>
        <button className="btn btn-primary" onClick={load} style={{ alignSelf: 'flex-end' }}>
          <SlidersHorizontal size={14} /> Apply
        </button>
      </div>

      {/* Results */}
      {loading
        ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} style={{ height: 140, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', opacity: .6 }} />
            ))}
          </div>
        : resources.length === 0
          ? <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--color-text-3)' }}>
              <Building2 size={40} style={{ opacity: .3, marginBottom: 12 }} />
              <p>No resources found</p>
            </div>
          : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
              {resources.map(r => (
                <Link key={r.id} to={`/resources/${r.id}`} style={{ textDecoration: 'none' }}>
                  <div className="card" style={{ padding: 20, height: '100%', transition: 'box-shadow .15s' }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow-md)'}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                      <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.06em', color: 'var(--color-text-3)' }}>
                        {r.type?.replace(/_/g, ' ')}
                      </span>
                      <span className={`badge ${r.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                        {r.status}
                      </span>
                    </div>
                    <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>{r.name}</h3>
                    <p style={{ fontSize: 13, color: 'var(--color-text-2)', marginBottom: 10 }}>{r.location}</p>
                    {r.capacity && (
                      <p style={{ fontSize: 12, color: 'var(--color-text-3)' }}>
                        Capacity: {r.capacity}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
      }
    </div>
  )
}
