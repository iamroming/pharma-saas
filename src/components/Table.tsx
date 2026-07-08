interface Col<T> {
  key: string
  header: string
  render?: (row: T) => React.ReactNode
  className?: string
}

interface Props<T> {
  columns: Col<T>[]
  data: T[]
  keyExtractor: (row: T) => string
  onRowClick?: (row: T) => void
  loading?: boolean
}

export default function Table<T>({ columns, data, keyExtractor, onRowClick, loading }: Props<T>) {
  if (loading) {
    return (
      <div className="overflow-x-auto" style={{ minWidth: 900 }}>
        <table className="table">
          <thead>
            <tr>
              {columns.map(c => (
                <th key={c.key}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...Array(5)].map((_, i) => (
              <tr key={i} className="table-row">
                {columns.map(c => (
                  <td key={c.key}>
                    <div style={{ height: 14, background: 'var(--border)', borderRadius: 4, width: '75%' }} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto" style={{ minWidth: 900 }}>
      <table className="table">
        <thead>
          <tr>
            {columns.map(c => (
              <th key={c.key} className={c.className ?? ''}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map(row => (
            <tr
              key={keyExtractor(row)}
              className={`table-row ${onRowClick ? 'cursor-pointer' : ''}`}
              onClick={() => onRowClick?.(row)}
            >
              {columns.map(c => (
                <td key={c.key} className={c.className ?? ''}>
                  {c.render ? c.render(row) : String((row as Record<string, unknown>)[c.key] ?? '\u2014')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
