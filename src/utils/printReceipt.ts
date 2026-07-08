import { Settings, ReceiptTemplate, ReceiptElementToggles, CartItem, Customer } from '@/types'
import { fmt } from '@/utils/format'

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

export function printReceipt(
  saleId: string,
  items: { name: string; tax: number; quantity: number; price: number; subtotal: number }[],
  customerName: string | null,
  customerPhone: string | null,
  subtotal: number,
  taxAmt: number,
  discAmt: number,
  grandTotal: number,
  createdAt: string,
  settings: Settings | null,
) {
  const receiptSettings = settings?.receipt_settings
  const template: ReceiptTemplate = receiptSettings?.template ?? 'a4-classic'
  const elements: ReceiptElementToggles = receiptSettings?.elements ?? {
    showLogo: true, showBusinessName: true, showAddress: true, showInvoiceDate: true,
    showInvoiceNumber: true, showCustomerInfo: true, showItemTable: true,
    showDiscount: true, showTax: true, showThankYou: true,
  }
  const thankYouMessage = receiptSettings?.thankYouMessage ?? 'Thank you for your business!'
  const currency = settings?.currency ?? 'INR'
  const invNum = `#${saleId.slice(-8).toUpperCase()}`

  const parts: string[] = []

  // Header
  const headerParts: string[] = []
  if (elements.showLogo && settings?.logo) {
    headerParts.push(`<img src="${settings.logo}" style="height:50px;object-fit:contain;margin-bottom:4px;" />`)
  }
  if (elements.showBusinessName) {
    headerParts.push(`<h2 style="margin:0;font-size:18px;">${settings?.business_name ?? 'MedCount'}</h2>`)
  }
  headerParts.push(`<p style="margin:2px 0 0;font-size:11px;color:#888;">TAX INVOICE</p>`)
  if (elements.showInvoiceDate) {
    headerParts.push(`<p style="margin:2px 0 0;font-size:10px;color:#999;">${fmt.dateTime(createdAt)}</p>`)
  }
  if (elements.showInvoiceNumber) {
    headerParts.push(`<p style="margin:2px 0 0;font-size:10px;color:#999;">Invoice: ${invNum}</p>`)
  }
  if (headerParts.length > 0) {
    parts.push(`<div class="header">${headerParts.join('')}</div>`)
  }

  // Customer
  if (elements.showCustomerInfo && customerName) {
    parts.push(`<div style="margin-bottom:10px;font-size:12px;">
      <div style="font-weight:600;">Bill To:</div>
      <div>${customerName}</div>
      ${customerPhone ? `<div style="color:#888;font-size:10px;">${customerPhone}</div>` : ''}
    </div>`)
  }

  parts.push(`<div class="divider"></div>`)

  // Items
  if (elements.showItemTable && items.length > 0) {
    const rows = items.map(item => `
      <tr>
        <td>${item.name}${item.tax > 0 ? `<br><span style="font-size:9px;color:#888;">GST ${item.tax}%</span>` : ''}</td>
        <td style="text-align:center;">${item.quantity}</td>
        <td style="text-align:right;">${fmt.currency(item.price, currency)}</td>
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

  if (elements.showThankYou && thankYouMessage) {
    parts.push(`<div class="footer">${thankYouMessage}</div>`)
  }

  const css = TEMPLATE_CSS[template]
  const html = `<html><head><title>Invoice</title><style>${css}</style></head><body>${parts.join('')}</body></html>`

  const win = window.open('', '_blank')
  if (!win) return
  win.document.write(html)
  win.document.close()
  win.print()
}
