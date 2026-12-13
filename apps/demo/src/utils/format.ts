import { formatDate, formatMoney, formatNumber } from '@nebula/ui'
import { NOW, TODAY_ISO } from '@/data/clock'

const D = (iso: string) => new Date(iso.length === 10 ? iso + 'T12:00:00' : iso)
export const fmtDate = (iso: string) =>
  formatDate(iso, { day: '2-digit', month: 'short', year: 'numeric' }).replace(/[.]/g, '').replace(/-/g, ' ')
export const fmtShort = (iso: string) => formatDate(iso, { day: '2-digit', month: 'short' }).replace(/[.]/g, '').replace('-', ' ')
export const fmtMoney = (n: number) => formatMoney(n, { maximumFractionDigits: 0 })
export const fmtCompact = (n: number) => formatNumber(n, { notation: 'compact', maximumFractionDigits: 1 })
export const fmtPercent = (value: number) => formatNumber(value / 100, { style: 'percent', maximumFractionDigits: 0 })
export function relative(iso: string) {
  const d = (NOW.getTime() - D(iso).getTime()) / 60000
  if (d < 1) return 'ahora'
  if (d < 60) return `hace ${Math.round(d)} min`
  if (d < 1440) return `hace ${Math.round(d / 60)} h`
  const days = Math.round(d / 1440)
  return days === 1 ? 'ayer' : `hace ${days} días`
}
export function dayLabel(iso: string) {
  const days = Math.floor((new Date(NOW).setHours(0, 0, 0, 0) - D(iso).setHours(0, 0, 0, 0)) / 86400000)
  if (days <= 0) return 'Hoy'
  if (days === 1) return 'Ayer'
  return formatDate(iso, { weekday: 'long', day: 'numeric', month: 'long' })
}
export const daysUntil = (iso: string) => Math.round((D(iso).getTime() - D(TODAY_ISO).getTime()) / 86400000)
