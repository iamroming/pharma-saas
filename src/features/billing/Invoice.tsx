import { useRef } from 'react'
import { CheckCircle, Printer, Plus } from 'lucide-react'
import { CartItem, Customer, Settings, ReceiptTemplate, ReceiptElementToggles } from '@/types'
import { fmt } from '@/utils/format'

interface Props {
  saleId: string
  cart: CartItem[]
  customer: Customer | null
  subtotal: number
  taxAmt: number
  discAmt: number
  grandTotal: number
  settings: Settings | null
  onNew: () => void
}

const TEMPLATE_CSS: Record<ReceiptTemplate, string> = {
  'thermal-classic': `
    @page { size: 80mm auto; margin: 5mm; }
    body { font-family: 'Courier New', monospace; max-width: 300px; margin: 0 auto; padding: 10px; font-size: 12px; color: #000; }
    .header { text-align: center; margin-bottom: 12px; }
    .divider { border-top: 1px dashed #999; margin: 8px 0; }
    .row { display: flex; justify-content: space-between; margin: 3px 0; }
    .total { font-weight: bold; font-size: 15px; margin-top: 4px; }
    .footer { text-align: center; margin-top: 12px; font-size: 10px; color: #666; }
    table { width: 100%; }
    th, td { padding: 2px 0; font-size: 11px; }
  `,
  'thermal-modern': `
    @page { size: 80mm auto; margin: 5mm; }
    body { font-family: Arial, sans-serif; max-width: 300px; margin: 0 auto; padding: 10px; font-size: 12px; color: #222; }
    .header { text-align: center; margin-bottom: 12px; border-bottom: 2px solid #333; padding-bottom: 8px; }
    .divider { border-top: 1px solid #ccc; margin: 8px 0; }
    .row { display: flex; justify-content: space-between; margin: 3px 0; font-size: 12px; }
    .total { font-weight: bold; font-size: 15px; border-top: 2px solid #333; padding-top: 6px; margin-top: 6px; }
    .footer { text-align: center; margin-top: 12px; font-size: 10px; color: #888; border-top: 1px solid #ccc; padding-top: 8px; }
    table { width: 100%; border-collapse: collapse; }
    th { border-bottom: 1px solid #333; font-size: 10px; text-transform: uppercase; padding: 4px 0; }
    td { padding: 4px 0; font-size: 11px; border-bottom: 1px dotted #ddd; }
  `,
  'a4-classic': `
    @page { size: A4 landscape; margin: 5px; }
    body { font-family: Arial, Helvetica, sans-serif; margin: 0; padding: 5px; font-size: 12px; width: 100%; box-sizing: border-box; color: #000; }
    .header { text-align: center; margin-bottom: 12px; }
    .divider { border-top: 1px dashed #999; margin: 8px 0; }
    .row { display: flex; justify-content: space-between; margin: 3px 0; }
    .total { font-weight: bold; font-size: 15px; }
    .footer { text-align: center; margin-top: 12px; font-size: 10px; color: #666; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 4px 6px; text-align: left; }
    th { border-bottom: 1px solid #999; }
    tr { border-bottom: 1px solid #eee; }
  `,
  'a4-modern': `
    @page { size: A4 landscape; margin: 5px; }
    body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 5px; font-size: 12px; width: 100%; box-sizing: border-box; color: #1a1a1a; }
    .header { text-align: center; margin-bottom: 14px; border-bottom: 3px solid #2563eb; padding-bottom: 10px; }
    .header h2 { color: #2563eb; margin: 0 0 4px 0; font-size: 18px; }
    .divider { border-top: 1px solid #e5e7eb; margin: 10px 0; }
    .row { display: flex; justify-content: space-between; margin: 3px 0; font-size: 12px; }
    .total { font-weight: bold; font-size: 16px; border-top: 2px solid #2563eb; padding-top: 6px; margin-top: 6px; color: #2563eb; }
    .footer { text-align: center; margin-top: 14px; font-size: 10px; color: #6b7280; border-top: 1px solid #e5e7eb; padding-top: 8px; }
    table { width: 100%; border-collapse: collapse; }
    th { background: #f3f4f6; font-size: 10px; text-transform: uppercase; letter-spacing: 0.5px; padding: 6px 8px; text-align: left; border-bottom: 2px solid #d1d5db; }
    td { padding: 6px 8px; font-size: 12px; border-bottom: 1px solid #f3f4f6; }
    tr:hover td { background: #f9fafb; }
  `,
}

function buildReceiptHTML(
  saleId: string,
  cart: CartItem[],
  customer: Customer | null,
  subtotal: number,
  taxAmt: number,
  discAmt: number,
  grandTotal: number,
  settings: Settings | null,
  template: ReceiptTemplate,
  elements: ReceiptElementToggles,
  thankYouMessage: string,
): string {
  const currency = settings?.currency ?? 'INR'
  const isThermal = template.startsWith('thermal')
  const invDate = fmt.dateTime(new Date().toISOString())
  const invNum = `#${saleId.slice(-8).toUpperCase()}`

  const parts: string[] = []

  // Header
  const headerParts: string[] = []
  if (elements.showLogo && settings?.logo) {
    headerParts.push(`<img src="${settings.logo}" style="height:${isThermal ? 30 : 50}px;object-fit:contain;margin-bottom:4px;" />`)
  }
  if (elements.showBusinessName) {
    headerParts.push(`<h2 style="margin:0;font-size:${isThermal ? 14 : 18}px;">${settings?.business_name ?? 'MedCount'}</h2>`)
  }
  headerParts.push(`<p style="margin:2px 0 0;font-size:11px;color:#888;">TAX INVOICE</p>`)
  if (elements.showInvoiceDate) {
    headerParts.push(`<p style="margin:2px 0 0;font-size:10px;color:#999;">${invDate}</p>`)
  }
  if (elements.showInvoiceNumber) {
    headerParts.push(`<p style="margin:2px 0 0;font-size:10px;color:#999;">Invoice: ${invNum}</p>`)
  }
  if (headerParts.length > 0) {
    parts.push(`<div class="header">${headerParts.join('')}</div>`)
  }

  // Customer info
  if (elements.showCustomerInfo && customer) {
    parts.push(`<div style="margin-bottom:10px;font-size:${isThermal ? 11 : 12}px;">
      <div style="font-weight:600;">Bill To:</div>
      <div>${customer.name}</div>
      ${customer.phone ? `<div style="color:#888;font-size:10px;">${customer.phone}</div>` : ''}
    </div>`)
  }

  // Divider
  parts.push(`<div class="divider"></div>`)

  // Items table
  if (elements.showItemTable && cart.length > 0) {
    const rows = cart.map(item => `
      <tr>
        <td>${item.medicine.name}${item.medicine.tax > 0 ? `<br><span style="font-size:9px;color:#888;">GST ${item.medicine.tax}%</span>` : ''}</td>
        <td style="text-align:center;">${item.quantity}</td>
        <td style="text-align:right;">${fmt.currency(item.medicine.selling_price ?? 0, currency)}</td>
        <td style="text-align:right;font-weight:600;">${fmt.currency(item.subtotal, currency)}</td>
      </tr>
    `).join('')

    parts.push(`<table>
      <thead><tr>
        <th style="text-align:left;">Item</th>
        <th style="text-align:center;">Qty</th>
        <th style="text-align:right;">Price</th>
        <th style="text-align:right;">Amount</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>`)
  }

  // Divider
  parts.push(`<div class="divider"></div>`)

  // Totals
  const totalLines: string[] = []
  totalLines.push(`<div class="row"><span>Subtotal</span><span>${fmt.currency(subtotal, currency)}</span></div>`)
  if (elements.showTax && taxAmt > 0) {
    totalLines.push(`<div class="row" style="color:#b45309;"><span>Tax (GST)</span><span>+${fmt.currency(taxAmt, currency)}</span></div>`)
  }
  if (elements.showDiscount && discAmt > 0) {
    totalLines.push(`<div class="row" style="color:#059669;"><span>Discount</span><span>−${fmt.currency(discAmt, currency)}</span></div>`)
  }
  totalLines.push(`<div class="row total"><span>Total</span><span>${fmt.currency(grandTotal, currency)}</span></div>`)
  parts.push(`<div>${totalLines.join('')}</div>`)

  // Thank you
  if (elements.showThankYou && thankYouMessage) {
    parts.push(`<div class="footer">${thankYouMessage}</div>`)
  }

  return parts.join('')
}

export default function Invoice({ saleId, cart, customer, subtotal, taxAmt, discAmt, grandTotal, settings, onNew }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  const receiptSettings = settings?.receipt_settings
  const template: ReceiptTemplate = receiptSettings?.template ?? 'a4-classic'
  const elements: ReceiptElementToggles = receiptSettings?.elements ?? {
    showLogo: true, showBusinessName: true, showAddress: true, showInvoiceDate: true,
    showInvoiceNumber: true, showCustomerInfo: true, showItemTable: true,
    showDiscount: true, showTax: true, showThankYou: true,
  }
  const thankYouMessage = receiptSettings?.thankYouMessage ?? 'Thank you for your business!'
  const isThermal = template.startsWith('thermal')

  function handlePrint() {
    const content = ref.current?.innerHTML ?? ''
    const win = window.open('', '_blank')
    if (!win) return

    const css = TEMPLATE_CSS[template]
    win.document.write(`<html><head><title>Invoice</title><style>${css}</style></head><body>${content}</body></html>`)
    win.document.close()
    win.print()
  }

  return (
    <div className="max-w-md mx-auto space-y-4">
      <div className="text-center">
        <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <CheckCircle size={24} className="text-emerald-600" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">Sale Complete!</h1>
        <p className="text-sm text-slate-500">Invoice #{saleId.slice(-8).toUpperCase()}</p>
      </div>

      <div ref={ref} className="card p-6">
        {/* Header */}
        {elements.showLogo && settings?.logo && (
          <div className="text-center mb-2">
            <img src={settings.logo} alt="logo" style={{ height: isThermal ? 30 : 50, objectFit: 'contain' }} />
          </div>
        )}
        {elements.showBusinessName && (
          <div className="header text-center mb-5">
            <h2 className="text-lg font-bold text-slate-900">{settings?.business_name ?? 'MedCount'}</h2>
            <p className="text-xs text-slate-500 mt-0.5">TAX INVOICE</p>
            {elements.showInvoiceDate && <p className="text-xs text-slate-400 mt-0.5">{fmt.dateTime(new Date().toISOString())}</p>}
            {elements.showInvoiceNumber && <p className="text-xs text-slate-400">Invoice: #{saleId.slice(-8).toUpperCase()}</p>}
          </div>
        )}

        {elements.showCustomerInfo && customer && (
          <div className="mb-4 text-sm">
            <div className="font-semibold text-slate-700">Bill To:</div>
            <div className="text-slate-600">{customer.name}</div>
            {customer.phone && <div className="text-slate-500 text-xs">{customer.phone}</div>}
          </div>
        )}

        <div className="divider border-t border-dashed border-slate-300 my-3" />

        {/* Items */}
        {elements.showItemTable && (
          <table className="w-full text-sm mb-3">
            <thead>
              <tr className="text-xs text-slate-400 font-medium">
                <th className="text-left py-1">Item</th>
                <th className="text-center">Qty</th>
                <th className="text-right">Price</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {cart.map(item => (
                <tr key={item.medicine.id} className="border-t border-slate-50">
                  <td className="py-2">
                    <div className="font-medium text-slate-800">{item.medicine.name}</div>
                    {item.medicine.tax > 0 && <div className="text-xs text-slate-400">GST {item.medicine.tax}%</div>}
                  </td>
                  <td className="text-center text-slate-600">{item.quantity}</td>
                  <td className="text-right text-slate-600">{fmt.currency(item.medicine.selling_price ?? 0, settings?.currency ?? 'INR')}</td>
                  <td className="text-right font-medium text-slate-800">{fmt.currency(item.subtotal, settings?.currency ?? 'INR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="divider border-t border-dashed border-slate-300 my-3" />

        {/* Totals */}
        <div className="space-y-1.5 text-sm">
          <div className="row flex justify-between text-slate-600">
            <span>Subtotal</span>
            <span>{fmt.currency(subtotal, settings?.currency ?? 'INR')}</span>
          </div>
          {elements.showTax && taxAmt > 0 && (
            <div className="row flex justify-between text-amber-600">
              <span>Tax (GST)</span>
              <span>+{fmt.currency(taxAmt, settings?.currency ?? 'INR')}</span>
            </div>
          )}
          {elements.showDiscount && discAmt > 0 && (
            <div className="row flex justify-between text-emerald-600">
              <span>Discount</span>
              <span>−{fmt.currency(discAmt, settings?.currency ?? 'INR')}</span>
            </div>
          )}
          <div className="row flex justify-between font-bold text-base text-slate-900 border-t border-slate-200 pt-2 mt-2 total">
            <span>Total</span>
            <span>{fmt.currency(grandTotal, settings?.currency ?? 'INR')}</span>
          </div>
        </div>

        {elements.showThankYou && thankYouMessage && (
          <div className="footer text-center mt-5 text-xs text-slate-400">
            {thankYouMessage}
          </div>
        )}
      </div>

      <div className="flex gap-3">
        <button onClick={handlePrint} className="btn" style={{ flex: 1, justifyContent: 'center', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--ink)' }}>
          <Printer size={16} /> Print ({isThermal ? 'Thermal' : 'A4'})
        </button>
        <button onClick={onNew} className="btn" style={{ flex: 1, justifyContent: 'center' }}>
          <Plus size={16} /> New Sale
        </button>
      </div>
    </div>
  )
}
