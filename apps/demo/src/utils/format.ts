import { formatDate, formatMoney, formatNumber, useI18n, useRegion } from '@miguelalrendon/ui'
import { NOW, TODAY_ISO } from '@/data/clock'

const D = (iso: string) => new Date(iso.length === 10 ? iso + 'T12:00:00' : iso)
const stamp = (iso: string, options: Intl.DateTimeFormatOptions) => formatDate(iso, options).replace(/[.]/g, '').replace(/-/g, ' ')
export const fmtDate = (iso: string) => stamp(iso, { day: '2-digit', month: 'short', year: 'numeric' })
export const fmtShort = (iso: string) => stamp(iso, { day: '2-digit', month: 'short' })
export const currencyCode = () => useRegion().currency
export const fmtMoney = (n: number) => formatMoney(n, { maximumFractionDigits: 0 })
export const fmtPercent = (value: number) => formatNumber(value / 100, { style: 'percent', maximumFractionDigits: 0 })
export const fmtSignedPercent = (value: number) => formatNumber(value / 100, { style: 'percent', maximumFractionDigits: 0, signDisplay: 'exceptZero' })
export const t = (key: string, params: Record<string, string | number> = {}) => useI18n().t(key, params)
export const capitalize = (text: string) => text.charAt(0).toLocaleUpperCase() + text.slice(1)
export const fmtCount = (n: number) => formatNumber(n)
export const fmtSigned = (n: number) => formatNumber(n, { signDisplay: 'exceptZero' })
export const fmtCompact = (n: number) => formatNumber(n, { notation: 'compact', maximumFractionDigits: 1 })
export const monthName = (month: number) => formatDate(new Date(2026, month - 1, 1, 12), { month: 'long' })
export const fmtClock = (hour: number, minute = 0) => formatDate(new Date(2026, 0, 5, hour, minute), { hour: 'numeric', minute: '2-digit' })
export function richParts(key: string, bold: Record<string, string>) {
  return t(key, Object.fromEntries(Object.keys(bold).map((name) => [name, `{${name}}`])))
    .split(/(\{\w+\})/)
    .filter(Boolean)
    .map((part) => {
      const name = /^\{(\w+)\}$/.exec(part)?.[1]
      return name && name in bold ? { text: bold[name], bold: true } : { text: part, bold: false }
    })
}
export function relative(iso: string) {
  const d = (NOW.getTime() - D(iso).getTime()) / 60000
  if (d < 1) return t('demo.rel.now')
  if (d < 60) return t('demo.rel.minutes', { n: fmtCount(Math.round(d)) })
  if (d < 1440) return t('demo.rel.hours', { n: fmtCount(Math.round(d / 60)) })
  const days = Math.round(d / 1440)
  return days === 1 ? t('demo.rel.yesterday') : t('demo.rel.days', { n: fmtCount(days) })
}
const daysAgo = (iso: string) => Math.floor((new Date(NOW).setHours(0, 0, 0, 0) - D(iso).setHours(0, 0, 0, 0)) / 86400000)
export function dayLabel(iso: string) {
  const days = daysAgo(iso)
  const i18n = useI18n()
  if (days <= 0) return i18n.t('nebula.feed.today')
  if (days === 1) return i18n.t('nebula.feed.yesterday')
  return formatDate(iso, { weekday: 'long', day: 'numeric', month: 'long' })
}
export function fmtWhen(iso: string) {
  const day = daysAgo(iso) <= 1 ? dayLabel(iso) : fmtShort(iso)
  return `${day}, ${formatDate(iso, { hour: '2-digit', minute: '2-digit' })}`
}
export const daysUntil = (iso: string) => Math.round((D(iso).getTime() - D(TODAY_ISO).getTime()) / 86400000)
