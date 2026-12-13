import { formatNumber } from './region'

export type TableRow = Record<string, unknown>
export type RowId = string | number
export interface TableColumn {
  key: string
  label: string
  sortable?: boolean
  numeric?: boolean
  align?: 'start' | 'center' | 'end'
  format?: (value: unknown, row?: Record<string, unknown>) => string
}
export interface TableSort {
  key: string
  dir: 'asc' | 'desc'
}

const NUMERIC = /^-?\d+(\.\d+)?$/

const comparable = (value: unknown): number | string | undefined => {
  const raw = value instanceof Date ? value.getTime() : value
  if (raw === null || raw === undefined || Number.isNaN(raw)) return undefined
  if (typeof raw === 'number') return raw
  const text = String(raw)
  const trimmed = text.trim()
  if (!trimmed) return undefined
  return NUMERIC.test(trimmed) ? Number(trimmed) : text
}

function compare(left: number | string, right: number | string, collator: Intl.Collator): number {
  if (typeof left === 'number' && typeof right === 'number') return left - right
  if (typeof left === 'number' || typeof right === 'number') return typeof left === 'number' ? -1 : 1
  return collator.compare(left, right)
}

export function sortRows<T = TableRow>(
  rows: T[],
  sort: TableSort | null | undefined,
  locale: string,
  rowOf: (item: T) => TableRow = (item) => item as TableRow,
): T[] {
  if (!sort) return rows
  const collator = new Intl.Collator(locale)
  const direction = sort.dir === 'desc' ? -1 : 1
  return [...rows].sort((a, b) => {
    const left = comparable(rowOf(a)[sort.key])
    const right = comparable(rowOf(b)[sort.key])
    if (left === undefined || right === undefined) return Number(left === undefined) - Number(right === undefined)
    return compare(left, right, collator) * direction
  })
}

export function nextSort(current: TableSort | null | undefined, key: string): TableSort {
  return { key, dir: current?.key === key && current.dir === 'asc' ? 'desc' : 'asc' }
}

export function cellText(column: TableColumn, value: unknown, row?: TableRow, region?: string): string {
  if (column.format) return column.format(value, row)
  if (value === null || value === undefined) return ''
  if (!column.numeric || typeof value !== 'number') return String(value)
  return Number.isFinite(value) ? formatNumber(value, undefined, { region }) : ''
}

export function uniqueKeys(ids: RowId[]): RowId[] {
  const seen = new Set<RowId>()
  return ids.map((id, index) => {
    const key = seen.has(id) ? `${id}#${index}` : id
    seen.add(id)
    return key
  })
}

export function rowIds(rows: TableRow[], rowKey: string): RowId[] {
  return uniqueKeys(rows.map((row, index) => (row[rowKey] as RowId | null | undefined) ?? `#${index}`))
}
