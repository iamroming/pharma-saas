export const fmt = {
  currency: (n: number, currency = 'INR') =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 2 }).format(n),

  number: (n: number) =>
    new Intl.NumberFormat('en-IN').format(n),

  date: (d: string | null) =>
    d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—',

  dateTime: (d: string | null) =>
    d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—',

  isExpiringSoon: (date: string | null, days = 30) => {
    if (!date) return false
    const diff = new Date(date).getTime() - Date.now()
    return diff > 0 && diff < days * 86400000
  },

  isExpired: (date: string | null) => {
    if (!date) return false
    return new Date(date).getTime() < Date.now()
  },
}
