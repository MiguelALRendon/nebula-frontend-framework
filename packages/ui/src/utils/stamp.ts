import { dateFrom } from './date/iso'
import { formatDate } from './region'

export interface Stamp {
  iso: string
  text: string
}

const STAMP_FORMAT: Intl.DateTimeFormatOptions = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }

export function toDate(at: unknown): Date | null {
  if (!(at instanceof Date) && typeof at !== 'string' && typeof at !== 'number') return null
  const date = dateFrom(at)
  return Number.isNaN(date.getTime()) ? null : date
}

export function stamp(at: unknown, region?: string): Stamp | null {
  const date = toDate(at)
  return date ? { iso: date.toISOString(), text: formatDate(date, STAMP_FORMAT, { region }) } : null
}
