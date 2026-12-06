export interface IsoRange { start: string; end: string }
export type ShortcutId = 'thisMonth' | 'last30Days'

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/
const MONTH = /^(\d{4})-(\d{2})$/
const LAST_DAYS = 29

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

export const isIso = (text: string | undefined): text is string => parseIso(text) !== null

export function addDays(iso: string, days: number): string {
  const date = parseIso(iso)
  if (!date) return iso
  date.setDate(date.getDate() + days)
  return toIso(date)
}

export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + month + delta
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 }
}

export function monthCells(year: number, month: number, weekStart: 0 | 1): (string | null)[] {
  const first = (new Date(year, month, 1).getDay() - weekStart + 7) % 7
  const days = new Date(year, month + 1, 0).getDate()
  return Array.from({ length: Math.ceil((first + days) / 7) * 7 }, (_, index) => {
    const day = index - first + 1
    return day < 1 || day > days ? null : toIso(new Date(year, month, day))
  })
}

export function isDisabled(iso: string, min?: string, max?: string): boolean {
  return (isIso(min) && iso < min) || (isIso(max) && iso > max)
}

export function orderRange(first: string, second: string): IsoRange {
  return first <= second ? { start: first, end: second } : { start: second, end: first }
}

export function rangeShortcut(id: ShortcutId, today: string): IsoRange {
  const base = parseIso(today) ?? new Date()
  if (id === 'last30Days') return { start: addDays(toIso(base), -LAST_DAYS), end: toIso(base) }
  return { start: toIso(new Date(base.getFullYear(), base.getMonth(), 1)), end: toIso(new Date(base.getFullYear(), base.getMonth() + 1, 0)) }
}

export function monthIso(year: number, month: number): string {
  return `${String(year).padStart(4, '0')}-${pad2(month + 1)}`
}

export function parseMonth(text: string | undefined): { year: number; month: number } | null {
  const match = typeof text === 'string' ? MONTH.exec(text) : null
  if (!match || Number(match[2]) < 1 || Number(match[2]) > 12) return null
  return { year: Number(match[1]), month: Number(match[2]) - 1 }
}

export function normalizeTime(text: string): string | null {
  const trimmed = text.trim()
  const colon = /^(\d{1,2}):(\d{2})$/.exec(trimmed)
  const compact = /^(\d{1,2})(\d{2})$/.exec(trimmed)
  const match = colon ?? compact
  if (!match) return null
  const hours = Number(match[1])
  const minutes = Number(match[2])
  return hours < 24 && minutes < 60 ? `${pad2(hours)}:${pad2(minutes)}` : null
}

export function splitTime(time: string | undefined): { hour: number; minute: number } | null {
  const normalized = typeof time === 'string' ? normalizeTime(time) : null
  if (normalized === null || normalized !== time) return null
  return { hour: Number(normalized.slice(0, 2)), minute: Number(normalized.slice(3)) }
}

export function minuteOptions(step: number): number[] {
  const unit = Number.isInteger(step) && step >= 1 && step <= 59 ? step : 1
  return Array.from({ length: Math.ceil(60 / unit) }, (_, index) => index * unit)
}

export function isTimeDisabled(time: string, min?: string, max?: string): boolean {
  return (splitTime(min) !== null && time < min!) || (splitTime(max) !== null && time > max!)
}

const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/

function lowerBound(min: string | undefined): string | undefined {
  if (min !== undefined && DATE_TIME.test(min) && isIso(min.slice(0, 10)) && splitTime(min.slice(11))) return min
  return isIso(min) ? `${min}T00:00` : undefined
}

function upperBound(max: string | undefined): string | undefined {
  if (max !== undefined && DATE_TIME.test(max) && isIso(max.slice(0, 10)) && splitTime(max.slice(11))) return max
  return isIso(max) ? `${max}T23:59` : undefined
}

export function clampDateTime(value: string, min?: string, max?: string): string | null {
  const lower = lowerBound(min)
  const upper = upperBound(max)
  if (lower !== undefined && upper !== undefined && lower > upper) return null
  if (lower !== undefined && value < lower) return lower
  if (upper !== undefined && value > upper) return upper
  return value
}

export function snapTimeToStep(time: string, step: number): string {
  const parts = splitTime(time)
  if (!parts) return time
  const options = minuteOptions(step)
  const candidates = [...options, 60]
  const nearest = candidates.reduce((best, option) => (Math.abs(option - parts.minute) < Math.abs(best - parts.minute) ? option : best), candidates[0])
  if (nearest < 60) return `${pad2(parts.hour)}:${pad2(nearest)}`
  if (parts.hour === 23) return `23:${pad2(options[options.length - 1])}`
  return `${pad2(parts.hour + 1)}:00`
}
