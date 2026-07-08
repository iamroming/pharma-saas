import { ChevronLeft, ChevronRight } from 'lucide-react'

interface Props {
  page: number
  total: number
  pageSize: number
  onChange: (p: number) => void
}

export default function Pagination({ page, total, pageSize, onChange }: Props) {
  const pages = Math.ceil(total / pageSize)
  if (pages <= 1) return null

  const from = (page - 1) * pageSize + 1
  const to = Math.min(page * pageSize, total)

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderTop: '1px solid var(--border)', fontSize: 13, color: 'var(--ink-muted)' }}>
      <span>Showing {from}\u2013{to} of {total}</span>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <button
          className="icon-btn"
          disabled={page === 1}
          onClick={() => onChange(page - 1)}
          style={{ opacity: page === 1 ? 0.4 : 1, cursor: page === 1 ? 'not-allowed' : 'pointer' }}
        >
          <ChevronLeft size={16} />
        </button>
        {[...Array(Math.min(pages, 7))].map((_, i) => {
          const p = i + 1
          return (
            <button
              key={p}
              onClick={() => onChange(p)}
              style={{
                width: 32,
                height: 32,
                borderRadius: 9,
                fontSize: 12,
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                background: p === page ? 'var(--brand)' : 'transparent',
                color: p === page ? 'white' : 'var(--ink-muted)',
                transition: 'background .12s',
              }}
            >
              {p}
            </button>
          )
        })}
        <button
          className="icon-btn"
          disabled={page === pages}
          onClick={() => onChange(page + 1)}
          style={{ opacity: page === pages ? 0.4 : 1, cursor: page === pages ? 'not-allowed' : 'pointer' }}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  )
}
