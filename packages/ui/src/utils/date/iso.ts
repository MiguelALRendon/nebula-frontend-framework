const ISO = /^(\d{4})-(\d{2})-(\d{2})$/

export const pad2 = (value: number): string => String(value).padStart(2, '0')

export function toIso(date: Date): string {
  return `${String(date.getFullYear()).padStart(4, '0')}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

export function parseIso(text: string | undefined): Date | null {
  const match = typeof text === 'string' ? ISO.exec(text) : null
  if (!match) return null
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12)
  date.setFullYear(Number(match[1]))
  return toIso(date) === text ? date : null
}

export function dateFrom(value: Date | string | number): Date {
  if (typeof value !== 'string' || !ISO.test(value)) return new Date(value)
  return parseIso(value) ?? new Date(Number.NaN)
}

export const isIso = (text: string | undefined): text is string => parseIso(text) !== null

export function addDays(iso: string, days: number): string {
  const date = parseIso(iso)
  if (!date) return iso
  date.setDate(date.getDate() + days)
  return toIso(date)
}

const DAY_MS = 86_400_000

export function dayNumber(iso: string): number {
  const date = parseIso(iso)
  return date ? Math.round(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS) : Number.NaN
}

export const MIN_ISO = '1000-01-01'
export const DAYS_PER_WEEK = 7

export const inRange = (iso: string | undefined): iso is string => isIso(iso) && iso >= MIN_ISO

export const weekdayOffset = (day: number, firstDay: number): number => (day - firstDay + DAYS_PER_WEEK) % DAYS_PER_WEEK

export function startOfWeek(iso: string, firstDay: number): string {
  const date = parseIso(iso)
  return date ? addDays(iso, -weekdayOffset(date.getDay(), firstDay)) : iso
}
