import { addDays, isIso, parseIso, toIso } from './iso'

export interface IsoRange {
  start: string
  end: string
}
export type ShortcutId = 'thisMonth' | 'last30Days'

const LAST_DAYS = 29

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
