export default function DataTable({ columns, rows, loading, emptyMessage = 'No data', onRowClick }) {
  if (loading) {
    return (
      <div className="card" style={{ overflow: 'hidden' }}>
        {[...Array(5)].map((_, i) => (
          <div key={i} style={{
            height: 48, margin: '1px 0',
            background: i % 2 === 0 ? 'var(--color-surface)' : 'var(--color-surface-2)',
            opacity: 0.5,
          }} />
        ))}
      </div>
    )
  }

  if (!rows || rows.length === 0) {
    return (
      <div className="card" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--color-text-3)', fontSize: 14 }}>
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="card" style={{ overflow: 'hidden' }}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-2)' }}>
              {columns.map(col => (
                <th
                  key={col.key}
                  style={{
                    padding: '10px 16px', textAlign: 'left',
                    fontSize: 12, fontWeight: 600,
                    color: 'var(--color-text-2)',
                    textTransform: 'uppercase', letterSpacing: '.05em',
                    whiteSpace: 'nowrap',
                    width: col.width,
                  }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr
                key={row.id || i}
                onClick={() => onRowClick?.(row)}
                style={{
                  borderBottom: i < rows.length - 1 ? '1px solid var(--color-border)' : 'none',
                  cursor: onRowClick ? 'pointer' : 'default',
                  transition: 'background .1s',
                }}
                onMouseEnter={e => { if (onRowClick) e.currentTarget.style.background = 'var(--color-surface-2)' }}
                onMouseLeave={e => { e.currentTarget.style.background = '' }}
              >
                {columns.map(col => (
                  <td key={col.key} style={{ padding: '12px 16px', ...col.style }}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
