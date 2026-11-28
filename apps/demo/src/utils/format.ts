const TODAY = new Date('2026-11-20T10:00:00')
const D = (iso: string) => new Date(iso.length === 10 ? iso + 'T12:00:00' : iso)
export const fmtDate = (iso: string) =>
  D(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' }).replace(/[.]/g, '').replace(/-/g, ' ')
export const fmtShort = (iso: string) => D(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short' }).replace(/[.]/g, '').replace('-', ' ')
export const fmtMoney = (n: number) => n.toLocaleString('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 })
export const fmtCompact = (n: number) => n.toLocaleString('es-MX', { notation: 'compact', maximumFractionDigits: 1 })
export const initials = (name: string) => name.split(' ').slice(0, 2).map((s) => s[0]).join('')
export function relative(iso: string) {
  const d = (TODAY.getTime() - D(iso).getTime()) / 60000
  if (d < 1) return 'ahora'
  if (d < 60) return `hace ${Math.round(d)} min`
  if (d < 1440) return `hace ${Math.round(d / 60)} h`
  const days = Math.round(d / 1440)
  return days === 1 ? 'ayer' : `hace ${days} días`
}
export function dayLabel(iso: string) {
  const days = Math.floor((new Date(TODAY).setHours(0, 0, 0, 0) - D(iso).setHours(0, 0, 0, 0)) / 86400000)
  if (days <= 0) return 'Hoy'
  if (days === 1) return 'Ayer'
  return D(iso).toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })
}
export const daysUntil = (iso: string) => Math.round((D(iso).getTime() - D('2026-11-20').getTime()) / 86400000)
