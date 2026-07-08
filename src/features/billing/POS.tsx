import { useEffect, useState, useRef } from 'react'
import { Search, Plus, Minus, Trash2, X, User, AlertTriangle, ShoppingCart, ReceiptText, ScanBarcode, UserPlus } from 'lucide-react'
import Modal from '@/components/Modal'
import CustomerForm from '@/features/customers/CustomerForm'
import { apiFetch, buildQuery } from '@/lib/api'
import { Medicine, Customer, CartItem } from '@/types'
import { fmt } from '@/utils/format'
import { useToast } from '@/components/Toast'
import { useSettings } from '@/context/SettingsContext'
import { useSubscription } from '@/context/SubscriptionContext'
import Spinner from '@/components/Spinner'
import BarcodeScannerModal from '@/components/BarcodeScannerModal'
import Invoice from './Invoice'

export default function POS() {
  const { toast } = useToast()
  const { settings } = useSettings()
  const { plan, maxInvoices, dailyOrders, isTrialPass } = useSubscription()
  const [invoiceCount, setInvoiceCount] = useState<number | null>(null)
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [search, setSearch] = useState('')
  const [custSearch, setCustSearch] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [discount, setDiscount] = useState(0)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState<{ saleId: string } | null>(null)
  const [custOpen, setCustOpen] = useState(false)
  const [addCustOpen, setAddCustOpen] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)
  const barcodeInputRef = useRef<HTMLInputElement>(null)
  const [scannerOpen, setScannerOpen] = useState(false)

  const isDailyLimited = isTrialPass && dailyOrders.daily_limit <= 30
  const dailyLimitReached = isDailyLimited && dailyOrders.remaining <= 0

  useEffect(() => { searchRef.current?.focus() }, [])

  useEffect(() => {
    async function fetchInvoiceCount() {
      try {
        const res = await apiFetch<{ total: number }>('/api/subscription/usage')
        setInvoiceCount(res.invoices_this_month)
      } catch {
        // silently fail
      }
    }
    fetchInvoiceCount()
  }, [])

  useEffect(() => {
    if (!search.trim()) { setMedicines([]); return }
    const t = setTimeout(async () => {
      try {
        const query = buildQuery({ term: search })
        const res = await apiFetch<{ data: Medicine[] }>(`/api/medicines/search${query}`)
        setMedicines(res.data ?? [])
      } catch (err) {
        console.error(err)
      }
    }, 250)
    return () => clearTimeout(t)
  }, [search])

  useEffect(() => {
    if (!custSearch.trim()) { setCustomers([]); return }
    const t = setTimeout(async () => {
      try {
        const query = buildQuery({ term: custSearch })
        const res = await apiFetch<{ data: Customer[] }>(`/api/customers/search${query}`)
        setCustomers(res.data ?? [])
      } catch (err) {
        console.error(err)
      }
    }, 250)
    return () => clearTimeout(t)
  }, [custSearch])

  function addToCart(m: Medicine) {
    setCart(c => {
      const ex = c.find(x => x.medicine.id === m.id)
      if (ex) {
        if (ex.quantity >= m.quantity) { toast('Max stock reached', 'info'); return c }
        return c.map(x => x.medicine.id === m.id
          ? { ...x, quantity: x.quantity + 1, subtotal: (x.quantity + 1) * (m.selling_price ?? 0) }
          : x)
      }
      return [...c, { medicine: m, quantity: 1, subtotal: m.selling_price ?? 0 }]
    })
    setSearch('')
    setMedicines([])
    searchRef.current?.focus()
  }

  function updateQty(id: string, delta: number) {
    setCart(c => c.map(x => {
      if (x.medicine.id !== id) return x
      const q = Math.max(1, Math.min(x.medicine.quantity, x.quantity + delta))
      return { ...x, quantity: q, subtotal: q * (x.medicine.selling_price ?? 0) }
    }))
  }

  function removeFromCart(id: string) {
    setCart(c => c.filter(x => x.medicine.id !== id))
  }

  const subtotal = cart.reduce((s, x) => s + x.subtotal, 0)
  const taxAmt = cart.reduce((s, x) => s + x.subtotal * (x.medicine.tax / 100), 0)
  const discAmt = Math.min(discount, subtotal)
  const grandTotal = subtotal + taxAmt - discAmt

  async function checkout() {
    if (cart.length === 0) { toast('Cart is empty', 'info'); return }
    if (dailyLimitReached) {
      toast('Daily order limit reached (30/day on trial). Upgrade your plan to continue.', 'error')
      return
    }
    if (invoiceCount !== null && invoiceCount >= maxInvoices) {
      toast(`Invoice limit reached (${maxInvoices}/month). Upgrade your plan to continue.`, 'error')
      return
    }
    setLoading(true)
    try {
      const res = await apiFetch<{ data: { id: string } }>('/api/sales/checkout', {
        method: 'POST',
        body: JSON.stringify({
          customer_id: selectedCustomer?.id ?? null,
          total: subtotal,
          discount: discAmt,
          tax: taxAmt,
          grand_total: grandTotal,
          items: cart.map(x => ({
            medicine_id: x.medicine.id,
            quantity: x.quantity,
            price: x.medicine.selling_price ?? 0,
          })),
        }),
      })

      setSuccess({ saleId: res.data.id })
      setInvoiceCount(prev => prev !== null ? prev + 1 : null)
      toast('Sale completed!')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Checkout failed'
      if (msg.includes('DAILY_LIMIT_REACHED') || msg.includes('Daily order limit reached')) {
        toast('Daily order limit reached. Please upgrade your plan.', 'error')
      } else if (msg.includes('INVOICE_LIMIT_REACHED') || msg.includes('Invoice limit reached')) {
        toast('Invoice limit reached. Please upgrade your plan.', 'error')
      } else {
        toast(msg, 'error')
      }
    } finally {
      setLoading(false)
    }
  }

  function newSale() {
    setCart([])
    setSelectedCustomer(null)
    setDiscount(0)
    setSearch('')
    setSuccess(null)
    setTimeout(() => searchRef.current?.focus(), 100)
  }

  if (success) {
    return (
      <Invoice
        saleId={success.saleId}
        cart={cart}
        customer={selectedCustomer}
        subtotal={subtotal}
        taxAmt={taxAmt}
        discAmt={discAmt}
        grandTotal={grandTotal}
        settings={settings}
        onNew={newSale}
      />
    )
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Billing</h1>
          <p className="page-sub">Scan a barcode or search a medicine to build the bill.</p>
        </div>
      </div>

      {/* Daily Order Limit Banner (Trial) */}
      {isDailyLimited && (
        <div
          className="panel"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 16px',
            marginBottom: 16,
            background: dailyLimitReached ? 'var(--danger-tint)' : dailyOrders.remaining <= 5 ? 'var(--amber-tint)' : 'var(--brand-tint)',
            borderColor: dailyLimitReached ? 'var(--danger)' : dailyOrders.remaining <= 5 ? 'var(--amber)' : 'var(--brand)',
          }}
        >
          {dailyLimitReached ? (
            <AlertTriangle size={16} style={{ color: 'var(--danger)', flexShrink: 0 }} />
          ) : (
            <AlertTriangle size={16} style={{ color: 'var(--brand)', flexShrink: 0 }} />
          )}
          <div style={{ flex: 1 }}>
            <span className="small" style={{ fontWeight: 600, color: 'var(--ink)' }}>
              Orders today: <span style={{ fontWeight: 700 }}>{dailyOrders.today_count}</span> / {dailyOrders.daily_limit}
            </span>
            {dailyLimitReached ? (
              <span className="small" style={{ color: 'var(--danger)', marginLeft: 8 }}>
                Daily limit reached — <a href="/app/subscription" style={{ textDecoration: 'underline', fontWeight: 600 }}>upgrade plan</a>
              </span>
            ) : dailyOrders.remaining <= 5 ? (
              <span className="small" style={{ color: 'var(--amber)', marginLeft: 8 }}>
                {dailyOrders.remaining} order{dailyOrders.remaining !== 1 ? 's' : ''} remaining today
              </span>
            ) : null}
          </div>
        </div>
      )}

      {/* Invoice Limit Banner */}
      {invoiceCount !== null && plan && (
        <div
          className="panel"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 16px',
            marginBottom: 16,
            background: invoiceCount >= maxInvoices ? 'var(--danger-tint)' : invoiceCount >= maxInvoices * 0.8 ? 'var(--amber-tint)' : 'var(--bg)',
            borderColor: invoiceCount >= maxInvoices ? 'var(--danger)' : invoiceCount >= maxInvoices * 0.8 ? 'var(--amber)' : 'var(--border)',
          }}
        >
          {invoiceCount >= maxInvoices ? (
            <AlertTriangle size={16} style={{ color: 'var(--danger)', flexShrink: 0 }} />
          ) : invoiceCount >= maxInvoices * 0.8 ? (
            <AlertTriangle size={16} style={{ color: 'var(--amber)', flexShrink: 0 }} />
          ) : null}
          <div style={{ flex: 1 }}>
            <span className="small" style={{ fontWeight: 600, color: 'var(--ink)' }}>
              Invoices this month: <span style={{ fontWeight: 700 }}>{invoiceCount}</span> / {maxInvoices >= 999999 ? '\u221E' : maxInvoices}
            </span>
            {invoiceCount >= maxInvoices && (
              <span className="small" style={{ color: 'var(--danger)', marginLeft: 8 }}>
                Limit reached — <a href="/app/subscription" style={{ textDecoration: 'underline', fontWeight: 600 }}>upgrade plan</a>
              </span>
            )}
          </div>
        </div>
      )}

      <div className="pos-grid">
        {/* Left: Search + Products */}
        <div>
          <div className="panel">
            {/* Search Bar - Icon Style */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 14px',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              marginBottom: 12,
            }}>
              <Search size={20} style={{ color: 'var(--ink-muted)', flexShrink: 0 }} />
              <input
                ref={searchRef}
                autoFocus
                placeholder="Search medicines..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  fontSize: 14,
                  fontFamily: "'Inter', sans-serif",
                  color: 'var(--ink)',
                  background: 'transparent',
                }}
              />
              {search && (
                <button onClick={() => { setSearch(''); setMedicines([]) }} className="icon-btn" style={{ width: 28, height: 28 }}>
                  <X size={14} />
                </button>
              )}
              <div style={{ width: 1, height: 24, background: 'var(--border)', flexShrink: 0 }} />
              <button
                onClick={() => setScannerOpen(true)}
                className="icon-btn"
                title="Scan barcode"
                style={{ width: 32, height: 32 }}
              >
                <ScanBarcode size={20} />
              </button>
              <div style={{ width: 1, height: 24, background: 'var(--border)', flexShrink: 0 }} />
              <button
                onClick={() => setCustOpen(!custOpen)}
                className="icon-btn"
                title="Select customer"
                style={{ width: 32, height: 32, position: 'relative' }}
              >
                {selectedCustomer ? (
                  <div style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: 'var(--brand)',
                    color: 'white',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 11,
                    fontWeight: 700,
                  }}>
                    {selectedCustomer.name[0].toUpperCase()}
                  </div>
                ) : (
                  <User size={20} />
                )}
              </button>
              <button
                onClick={() => setAddCustOpen(true)}
                className="icon-btn"
                title="Add new customer"
                style={{ width: 32, height: 32 }}
              >
                <UserPlus size={20} />
              </button>
            </div>

            {/* Hidden barcode input for scanner */}
            <input
              ref={barcodeInputRef}
              type="text"
              style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  const val = (e.target as HTMLInputElement).value.trim()
                  if (val) {
                    setSearch(val)
                    ;(e.target as HTMLInputElement).value = ''
                  }
                }
              }}
            />

            {/* Selected Customer Chip */}
            {selectedCustomer && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 10px',
                marginBottom: 12,
                background: 'var(--brand-tint)',
                borderRadius: 8,
                fontSize: 12,
                color: 'var(--brand)',
                fontWeight: 600,
              }}>
                <User size={14} />
                <span>{selectedCustomer.name}</span>
                {selectedCustomer.phone && <span style={{ color: 'var(--ink-muted)', fontWeight: 400 }}>({selectedCustomer.phone})</span>}
                <button
                  onClick={() => setSelectedCustomer(null)}
                  style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--brand)', padding: 2 }}
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* Customer Search Dropdown */}
            {custOpen && !selectedCustomer && (
              <div style={{
                marginBottom: 12,
                padding: 10,
                border: '1px solid var(--border)',
                borderRadius: 8,
                background: 'var(--surface)',
              }}>
                <input
                  className="input"
                  style={{ width: '100%', marginBottom: 8 }}
                  placeholder="Search customer by name or phone..."
                  value={custSearch}
                  onChange={e => setCustSearch(e.target.value)}
                  autoFocus
                />
                {customers.length > 0 && (
                  <div style={{ maxHeight: 150, overflowY: 'auto' }}>
                    {customers.map(c => (
                      <button
                        key={c.id}
                        onClick={() => {
                          setSelectedCustomer(c)
                          setCustSearch('')
                          setCustomers([])
                          setCustOpen(false)
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          width: '100%',
                          padding: '8px 10px',
                          border: 'none',
                          background: 'transparent',
                          cursor: 'pointer',
                          borderRadius: 6,
                          textAlign: 'left',
                          fontSize: 13,
                          color: 'var(--ink)',
                        }}
                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg)')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                      >
                        <User size={14} style={{ color: 'var(--ink-muted)' }} />
                        <div>
                          <div style={{ fontWeight: 600 }}>{c.name}</div>
                          {c.phone && <div style={{ fontSize: 11, color: 'var(--ink-muted)' }}>{c.phone}</div>}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
                {custSearch && customers.length === 0 && (
                  <p style={{ textAlign: 'center', color: 'var(--ink-muted)', fontSize: 12, padding: 8 }}>No customers found</p>
                )}
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                  <button className="btn" style={{ flex: 1, fontSize: 12 }} onClick={() => { setCustOpen(false); setCustSearch('') }}>
                    Cancel
                  </button>
                  <button className="btn btn-primary" style={{ flex: 1, fontSize: 12 }} onClick={() => { setCustOpen(false); setAddCustOpen(true) }}>
                    <UserPlus size={12} /> New
                  </button>
                </div>
              </div>
            )}

            {medicines.length > 0 && (
              <div className="pos-results">
                {medicines.map(m => (
                  <button
                    key={m.id}
                    className="pos-result-row"
                    onClick={() => addToCart(m)}
                    disabled={m.quantity <= 0}
                  >
                    <div>
                      <div className="cell-title">{m.name}</div>
                      <div className="small muted">Stock: {m.quantity}</div>
                    </div>
                    <div className="mono">{fmt.currency(m.selling_price ?? 0)}</div>
                  </button>
                ))}
              </div>
            )}

            {medicines.length === 0 && !search && (
              <div className="pos-quick-grid">
                {cart.length === 0 && (
                  <p className="muted small" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px 0' }}>
                    Search for medicines to add to cart
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right: Cart */}
        <div className="panel cart-panel">
          <div className="panel-head">
            <h3>
              <ShoppingCart size={16} style={{ marginRight: 6, verticalAlign: -3 }} />
              Cart
            </h3>
            <span className="small muted">{cart.length} item{cart.length !== 1 ? 's' : ''}</span>
          </div>

          <div className="cart-lines">
            {cart.length === 0 && (
              <p className="muted small">Cart is empty. Scan or search to add medicines.</p>
            )}
            {cart.map(item => (
              <div className="cart-line" key={item.medicine.id}>
                <div>
                  <div className="cell-title">{item.medicine.name}</div>
                  <div className="small muted mono">{fmt.currency(item.medicine.selling_price ?? 0)} each</div>
                </div>
                <div className="qty-control">
                  <button className="icon-btn" onClick={() => updateQty(item.medicine.id, -1)} style={{ width: 26, height: 26 }}>
                    <Minus size={13} />
                  </button>
                  <span className="mono" style={{ fontSize: 13, fontWeight: 600, minWidth: 24, textAlign: 'center' }}>{item.quantity}</span>
                  <button className="icon-btn" onClick={() => updateQty(item.medicine.id, 1)} style={{ width: 26, height: 26 }}>
                    <Plus size={13} />
                  </button>
                </div>
                <div className="mono cart-line-total">{fmt.currency(item.subtotal)}</div>
                <button className="icon-btn icon-btn-danger" onClick={() => removeFromCart(item.medicine.id)}>
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="cart-footer">
            <div className="totals-row">
              <span>Subtotal</span>
              <span className="mono">{fmt.currency(subtotal - taxAmt)}</span>
            </div>
            <div className="totals-row">
              <span>GST</span>
              <span className="mono">{fmt.currency(taxAmt)}</span>
            </div>
            {discAmt > 0 && (
              <div className="totals-row" style={{ color: 'var(--brand)' }}>
                <span>Discount</span>
                <span className="mono">-{fmt.currency(discAmt)}</span>
              </div>
            )}
            <div className="totals-row totals-grand">
              <span>Total</span>
              <span className="mono">{fmt.currency(grandTotal)}</span>
            </div>
            <button
              className="btn btn-primary checkout-btn"
              disabled={cart.length === 0 || loading || dailyLimitReached}
              onClick={checkout}
            >
              {loading ? (
                <Spinner size="sm" />
              ) : (
                <>
                  <ReceiptText size={16} />
                  Complete Sale
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <Modal open={addCustOpen} onClose={() => setAddCustOpen(false)} title="Add Customer">
        <CustomerForm
          customer={null}
          onDone={() => { setAddCustOpen(false); setCustSearch(''); setCustomers([]) }}
        />
      </Modal>

      <BarcodeScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScan={(barcode) => { setSearch(barcode); searchRef.current?.focus() }}
      />
    </div>
  )
}
