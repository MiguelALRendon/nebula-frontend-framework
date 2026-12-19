import { addDays, DAYS_PER_WEEK, dayNumber, inRange, MIN_ISO, parseIso, startOfWeek } from './date/iso'
import { SCHEDULER_VIEWS, type SchedulerErrorReason, type SchedulerView } from './schedulerTypes'

export const MAX_SCHEDULER_ITEMS = 5000
export const DEFAULT_RANGE = { startHour: 8, endHour: 18, slotMinutes: 30 } as const
const MINUTES_PER_HOUR = 60
const MINUTES_PER_DAY = 1440
const SECONDS_PER_MINUTE = 60
const MAX_HOUR = 24
const DATETIME = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/

export interface SchedulerRange {
  startHour: number
  endHour: number
  slotMinutes: number
}

export interface SchedulerRow {
  id: string
  name: string
}

export interface SchedulerItem {
  id: string
  resourceId: string
  title: string
  start: string
  end: string
  from: number
  to: number
}

export interface SchedulerWindow {
  start: number
  end: number
  firstColumn: number
  columns: number
  date: string
}

export interface SchedulerColumn {
  start: number
  end: number
  date: string
}

export interface SchedulerSegment {
  key: string
  eventId: string
  row: number
  lane: number
  column: number
  left: number
  width: number
}

export interface SchedulerLayout {
  columns: SchedulerColumn[]
  windows: SchedulerWindow[]
  segments: SchedulerSegment[]
  lanes: number[]
}

export interface SchedulerModel {
  rows: SchedulerRow[]
  items: SchedulerItem[]
  errors: SchedulerErrorReason[]
}

export function parseDateTime(text: unknown): number | null {
  const match = typeof text === 'string' ? DATETIME.exec(text) : null
  if (!match || !inRange(match[1])) return null
  const hour = Number(match[2])
  const minute = Number(match[3])
  const second = Number(match[4] ?? 0)
  if (hour > MAX_HOUR - 1 || minute > MINUTES_PER_HOUR - 1 || second > SECONDS_PER_MINUTE - 1) return null
  return dayNumber(match[1]) * MINUTES_PER_DAY + hour * MINUTES_PER_HOUR + minute + second / SECONDS_PER_MINUTE
}

export function normalizeRange(startHour: unknown, endHour: unknown, slotMinutes: unknown): { range: SchedulerRange; valid: boolean } {
  const span = (endHour as number) - (startHour as number)
  const valid =
    Number.isInteger(startHour) &&
    Number.isInteger(endHour) &&
    (startHour as number) >= 0 &&
    (endHour as number) <= MAX_HOUR &&
    span > 0 &&
    Number.isInteger(slotMinutes) &&
    (slotMinutes as number) > 0 &&
    (span * MINUTES_PER_HOUR) % (slotMinutes as number) === 0
  return valid ? { range: { startHour, endHour, slotMinutes } as SchedulerRange, valid } : { range: { ...DEFAULT_RANGE }, valid }
}

export function normalizeView(view: unknown): SchedulerView {
  return SCHEDULER_VIEWS.includes(view as SchedulerView) ? (view as SchedulerView) : 'week'
}

export function normalizeDate(date: unknown, today: string): { date: string; valid: boolean } {
  const valid = typeof date === 'string' && inRange(date)
  return { date: valid ? date : today, valid }
}

export function shiftPeriod(date: string, view: SchedulerView, direction: number): string {
  const next = addDays(date, direction * (view === 'day' ? 1 : DAYS_PER_WEEK))
  return next >= MIN_ISO ? next : date
}

function readEvent(raw: unknown, rows: Map<string, number>): SchedulerItem | null {
  if (typeof raw !== 'object' || raw === null) return null
  const { id, resourceId, start, end, title } = raw as Record<string, unknown>
  if (typeof id !== 'string' || id === '' || typeof resourceId !== 'string' || !rows.has(resourceId)) return null
  const from = parseDateTime(start)
  const to = parseDateTime(end)
  if (from === null || to === null || to <= from) return null
  return { id, resourceId, title: typeof title === 'string' ? title : '', start: start as string, end: end as string, from, to }
}

function readRows(input: unknown[], errors: Set<SchedulerErrorReason>): SchedulerRow[] {
  const rows: SchedulerRow[] = []
  const seen = new Set<string>()
  for (const raw of input) {
    const { id, name } = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>
    if (typeof id !== 'string' || id === '' || seen.has(id)) errors.add('invalid-resource')
    else {
      seen.add(id)
      rows.push({ id, name: typeof name === 'string' ? name : '' })
    }
  }
  return rows
}

export function buildModel(resources: unknown, events: unknown): SchedulerModel {
  const errors = new Set<SchedulerErrorReason>()
  const resourceList = Array.isArray(resources) ? resources : []
  const eventList = Array.isArray(events) ? events : []
  if (resourceList.length > MAX_SCHEDULER_ITEMS || eventList.length > MAX_SCHEDULER_ITEMS) errors.add('too-many-items')
  const rows = readRows(resourceList.slice(0, MAX_SCHEDULER_ITEMS), errors)
  const index = new Map(rows.map((row, position) => [row.id, position]))
  const seen = new Set<string>()
  const items: SchedulerItem[] = []
  for (const raw of eventList.slice(0, MAX_SCHEDULER_ITEMS)) {
    const item = readEvent(raw, index)
    if (!item || seen.has(item.id)) errors.add('invalid-event')
    else {
      seen.add(item.id)
      items.push(item)
    }
  }
  return { rows, items, errors: [...errors] }
}

function slotColumns(date: string, range: SchedulerRange): SchedulerColumn[] {
  const base = dayNumber(date) * MINUTES_PER_DAY + range.startHour * MINUTES_PER_HOUR
  const count = ((range.endHour - range.startHour) * MINUTES_PER_HOUR) / range.slotMinutes
  return Array.from({ length: count }, (_, slot) => ({
    start: base + slot * range.slotMinutes,
    end: base + (slot + 1) * range.slotMinutes,
    date,
  }))
}

export function buildPeriod(
  view: SchedulerView,
  date: string,
  range: SchedulerRange,
  firstDay: number,
): { columns: SchedulerColumn[]; windows: SchedulerWindow[] } {
  if (view === 'day') {
    const columns = slotColumns(date, range)
    return { columns, windows: [{ start: columns[0].start, end: columns[columns.length - 1].end, firstColumn: 0, columns: columns.length, date }] }
  }
  const first = startOfWeek(date, firstDay)
  const days = Array.from({ length: DAYS_PER_WEEK }, (_, offset) => addDays(first, offset))
  const columns = days.map((day) => ({
    start: dayNumber(day) * MINUTES_PER_DAY + range.startHour * MINUTES_PER_HOUR,
    end: dayNumber(day) * MINUTES_PER_DAY + range.endHour * MINUTES_PER_HOUR,
    date: day,
  }))
  return { columns, windows: columns.map((column, position) => ({ ...column, firstColumn: position, columns: 1 })) }
}

function assignLanes(segments: SchedulerSegment[], rowCount: number): number[] {
  const lanes = new Array<number>(rowCount).fill(1)
  const ends: number[][] = Array.from({ length: rowCount }, () => [])
  for (const segment of [...segments].sort((a, b) => a.row - b.row || a.left - b.left)) {
    const taken = ends[segment.row]
    let lane = taken.findIndex((end) => end <= segment.left + Number.EPSILON)
    if (lane === -1) lane = taken.length
    taken[lane] = segment.left + segment.width
    segment.lane = lane
    lanes[segment.row] = Math.max(lanes[segment.row], lane + 1)
  }
  return lanes
}

export function buildLayout(model: SchedulerModel, view: SchedulerView, date: string, range: SchedulerRange, firstDay: number): SchedulerLayout {
  const { columns, windows } = buildPeriod(view, date, range, firstDay)
  const rowIndex = new Map(model.rows.map((row, position) => [row.id, position]))
  const slot = range.slotMinutes
  const segments: SchedulerSegment[] = []
  for (const item of model.items) {
    for (const window of windows) {
      const from = Math.max(item.from, window.start)
      const to = Math.min(item.to, window.end)
      if (from >= to) continue
      const length = window.end - window.start
      const left = (window.firstColumn + ((from - window.start) / length) * window.columns) / columns.length
      const width = (((to - from) / length) * window.columns) / columns.length
      const inside = view === 'day' ? Math.floor((from - window.start) / slot) : 0
      segments.push({
        key: `s${segments.length}`,
        eventId: item.id,
        row: rowIndex.get(item.resourceId) as number,
        lane: 0,
        column: window.firstColumn + inside,
        left,
        width,
      })
    }
  }
  const lanes = assignLanes(segments, model.rows.length)
  segments.sort((a, b) => a.row - b.row || a.left - b.left || a.lane - b.lane)
  return { columns, windows, segments, lanes }
}

export function verticalNeighbor(segments: SchedulerSegment[], key: string, direction: 1 | -1): string | undefined {
  const current = segments.find((segment) => segment.key === key)
  if (!current) return undefined
  const rows = [...new Set(segments.map((segment) => segment.row))].sort((a, b) => a - b)
  const target = rows[rows.indexOf(current.row) + direction]
  if (target === undefined) return key
  return segments
    .filter((segment) => segment.row === target)
    .reduce((best, segment) => (Math.abs(segment.left - current.left) < Math.abs(best.left - current.left) ? segment : best)).key
}

export function columnTime(column: SchedulerColumn): Date {
  const minutes = column.start - dayNumber(column.date) * MINUTES_PER_DAY
  const date = parseIso(column.date) as Date
  date.setHours(Math.floor(minutes / MINUTES_PER_HOUR), minutes % MINUTES_PER_HOUR)
  return date
}
