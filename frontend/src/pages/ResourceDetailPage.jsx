import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { resourceService } from '../services'

export default function ResourceDetailPage() {
  const { id } = useParams()
  const [resource, setResource] = useState(null)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    resourceService.getById(id).then(r => setResource(r.data)).finally(() => setLoading(false))
  }, [id])

  if (loading) return <div className="page-loader"><div className="spinner" style={{ width: 28, height: 28 }} /></div>
  if (!resource) return <p>Resource not found.</p>

  return (
    <div style={{ maxWidth: 620 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
        <div>
          <p style={{ fontSize: 12, color: 'var(--color-text-3)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>
            {resource.type?.replace(/_/g, ' ')}
          </p>
          <h1 style={{ fontSize: 22, fontWeight: 600 }}>{resource.name}</h1>
          <p style={{ color: 'var(--color-text-2)', marginTop: 4 }}>{resource.location}</p>
        </div>
        <span className={`badge ${resource.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
          {resource.status}
        </span>
      </div>

      <div className="card" style={{ padding: 24, marginBottom: 20 }}>
        {resource.description && (
          <p style={{ fontSize: 14, color: 'var(--color-text-2)', marginBottom: 16 }}>{resource.description}</p>
        )}
        {resource.capacity && (
          <p style={{ fontSize: 14 }}>Capacity: <strong>{resource.capacity}</strong></p>
        )}
      </div>

      {resource.status === 'ACTIVE' && (
        <Link to={`/bookings/new?resourceId=${resource.id}`} className="btn btn-primary">
          <CalendarDays size={15} /> Book this resource
        </Link>
      )}
    </div>
  )
}
