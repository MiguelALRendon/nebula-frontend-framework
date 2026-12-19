import { DAYS_PER_WEEK, pad2, toIso, weekdayOffset } from './iso'

const MONTH = /^(\d{4})-(\d{2})$/

export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const total = year * 12 + month + delta
  return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 }
}

export function monthCells(year: number, month: number, weekStart: 0 | 1): (string | null)[] {
  const first = weekdayOffset(new Date(year, month, 1).getDay(), weekStart)
  const days = new Date(year, month + 1, 0).getDate()
  return Array.from({ length: Math.ceil((first + days) / DAYS_PER_WEEK) * DAYS_PER_WEEK }, (_, index) => {
    const day = index - first + 1
    return day < 1 || day > days ? null : toIso(new Date(year, month, day))
  })
}

export function monthIso(year: number, month: number): string {
  return `${String(year).padStart(4, '0')}-${pad2(month + 1)}`
}

export function parseMonth(text: string | undefined): { year: number; month: number } | null {
  const match = typeof text === 'string' ? MONTH.exec(text) : null
  if (!match || Number(match[2]) < 1 || Number(match[2]) > 12) return null
  return { year: Number(match[1]), month: Number(match[2]) - 1 }
}
