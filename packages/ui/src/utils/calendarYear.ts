import { DAYS_PER_WEEK, weekdayOffset } from './date/iso'

export interface CalendarDay {
  date: string
  week: number
  row: number
  month: number
}

const YEAR_MIN = 1000
const YEAR_MAX = 9999
const NOON = 12
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

export const isoDate = (date: Date) => `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export function parseIsoDate(value: unknown): Date | null {
  if (typeof value !== 'string' || !ISO_DATE.test(value)) return null
  const date = new Date(`${value}T12:00:00`)
  return Number.isNaN(date.getTime()) || isoDate(date) !== value ? null : date
}

export function calendarYear(year: number, firstDay: 0 | 1): CalendarDay[] {
  if (!Number.isInteger(year) || year < YEAR_MIN || year > YEAR_MAX) return []
  const cursor = new Date(year, 0, 1, NOON)
  const offset = weekdayOffset(cursor.getDay(), firstDay)
  const days: CalendarDay[] = []
  while (cursor.getFullYear() === year) {
    const slot = offset + days.length
    days.push({ date: isoDate(cursor), week: Math.floor(slot / DAYS_PER_WEEK), row: slot % DAYS_PER_WEEK, month: cursor.getMonth() })
    cursor.setDate(cursor.getDate() + 1)
  }
  return days
}
