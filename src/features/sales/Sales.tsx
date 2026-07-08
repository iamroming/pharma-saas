import { useEffect, useState, useCallback } from 'react'
import { ShoppingCart, ChevronDown, ChevronUp, Calendar, Printer } from 'lucide-react'
import { Sale } from '@/types'
import { fmt } from '@/utils/format'
import Pagination from '@/components/Pagination'
import Empty from '@/components/Empty'
import SearchInput from '@/components/SearchInput'
import { apiFetch, buildQuery } from '@/lib/api'
import { useSettings } from '@/context/SettingsContext'
import { printReceipt } from '@/utils/printReceipt'

const PAGE_SIZE = 20

function todayStr() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function Sales() {
  const { settings } = useSettings()
  const [data, setData] = useState<Sale[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [date, setDate] = useState(todayStr())
  const [expanded, setExpanded] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const query = buildQuery({ page, pageSize: PAGE_SIZE, search, date })
      const res = await apiFetch<{ data: Sale[]; total: number }>(`/api/sales${query}`)
      setData(res.data ?? [])
      setTotal(res.total ?? 0)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [page, search, date])

  useEffect(() => { load() }, [load])
  useEffect(() => { setPage(1) }, [search, date])

  function handleReprint(sale: Sale) {
    const items = (sale.sale_items ?? []).map(si => ({
      name: (si.medicines as { name: string } | undefined)?.name ?? 'Item',
      tax: (si.medicines as { tax: number } | undefined)?.tax ?? 0,
      quantity: si.quantity,
      price: si.price,
      subtotal: si.price * si.quantity,
    }))
    printReceipt(
      sale.id,
      items,
      sale.customers?.name ?? null,
      sale.customers?.phone ?? null,
      sale.total,
      sale.tax,
      sale.discount,
      sale.grand_total,
      sale.created_at,
      settings,
    )
  }

  const cols = [
    { key: 'created_at', header: 'Date', render: (r: Sale) => fmt.dateTime(r.created_at) },
    { key: 'customer', header: 'Customer', render: (r: Sale) => r.customers?.name ?? <span className="muted small">Walk-in</span> },
    { key: 'items', header: 'Items', render: (r: Sale) => `${r.sale_items?.length ?? 0} items` },
    { key: 'total', header: 'Subtotal', render: (r: Sale) => <span className="mono">{fmt.currency(r.total)}</span> },
    { key: 'discount', header: 'Discount', render: (r: Sale) => r.discount > 0 ? <span style={{ color: 'var(--brand)' }} className="mono">-{fmt.currency(r.discount)}</span> : <span className="muted small">{'\u2014'}</span> },
    { key: 'tax', header: 'Tax', render: (r: Sale) => r.tax > 0 ? <span className="mono" style={{ color: 'var(--amber)' }}>+{fmt.currency(r.tax)}</span> : <span className="muted small">{'\u2014'}</span> },
    { key: 'grand_total', header: 'Grand Total', render: (r: Sale) => <span style={{ fontWeight: 700, color: 'var(--brand)' }} className="mono">{fmt.currency(r.grand_total)}</span> },
    {
      key: 'expand', header: '',
      render: (r: Sale) => (
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="icon-btn" title="Print receipt" onClick={e => { e.stopPropagation(); handleReprint(r) }}>
            <Printer size={14} />
          </button>
          <button className="icon-btn" onClick={e => { e.stopPropagation(); setExpanded(expanded === r.id ? null : r.id) }}>
            {expanded === r.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
      )
    },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Sales History</h1>
          <p className="page-sub">{fmt.number(total)} transactions</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div className="search-box" style={{ flex: 1, minWidth: 220 }}>
          <SearchInput value={search} onChange={setSearch} placeholder="Search by customer..." />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Calendar size={16} className="muted" />
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="input"
            style={{ width: 'auto', padding: '9px 11px' }}
          />
          {date && (
            <button
              onClick={() => setDate('')}
              className="small muted"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--ink-muted)' }}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
        {data.length === 0 && !loading ? (
          <Empty icon={<ShoppingCart size={40} />} title="No sales found" description={date ? `No sales on ${date}` : "Sales will appear here after POS transactions"} />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    {cols.map(c => <th key={c.key}>{c.header}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {data.map(row => (
                    <>
                      <tr key={row.id} className="table-row">
                        {cols.map(c => <td key={c.key}>{c.render(row)}</td>)}
                      </tr>
                      {expanded === row.id && (
                        <tr key={`${row.id}-exp`} style={{ background: 'var(--bg)' }}>
                          <td colSpan={cols.length} style={{ padding: '12px 24px' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                              {row.sale_items?.map(item => (
                                <div key={item.id} className="small muted" style={{ display: 'flex', justifyContent: 'space-between' }}>
                                  <span>{(item.medicines as { name: string } | undefined)?.name ?? item.medicine_id ?? '\u2014'} x {item.quantity}</span>
                                  <span className="mono">{fmt.currency(item.price * item.quantity)}</span>
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>
            <Pagination page={page} total={total} pageSize={PAGE_SIZE} onChange={setPage} />
          </>
        )}
      </div>
    </div>
  )
}
