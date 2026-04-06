export default function StatCard({ label, value, icon: Icon, color, bg, delta }) {
  return (
    <div className="card" style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', gap: 16 }}>
      {Icon && (
        <div style={{
          width: 44, height: 44, borderRadius: 'var(--radius-md)',
          background: bg || 'var(--color-surface-2)',
          display: 'grid', placeItems: 'center', flexShrink: 0,
        }}>
          <Icon size={20} color={color || 'var(--color-text-2)'} />
        </div>
      )}
      <div>
        <div style={{ fontSize: 26, fontWeight: 600, lineHeight: 1 }}>{value ?? '—'}</div>
        <div style={{ fontSize: 13, color: 'var(--color-text-2)', marginTop: 4 }}>{label}</div>
        {delta !== undefined && (
          <div style={{ fontSize: 12, marginTop: 3, color: delta >= 0 ? 'var(--color-success)' : 'var(--color-danger)' }}>
            {delta >= 0 ? '+' : ''}{delta} this week
          </div>
        )}
      </div>
    </div>
  )
}
