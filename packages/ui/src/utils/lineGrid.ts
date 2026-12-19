export type LineRow = Record<string, unknown>
export type LineColumnType = 'text' | 'number' | 'select'
export type LineError = 'required' | 'negative' | 'option'

export interface LineOption {
  value: string
  label: string
}

export interface LineColumn {
  key: string
  label: string
  type?: LineColumnType
  options?: LineOption[]
  editable?: boolean
  required?: boolean
  compute?: (row: LineRow) => number
  total?: boolean
  format?: 'number' | 'money'
}

export const MAX_ROWS = 500

export const rowLimit = (value: number | undefined): number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 1 ? Math.floor(value) : MAX_ROWS

export const isComputed = (column: LineColumn): boolean => typeof column.compute === 'function'
export const isEditable = (column: LineColumn): boolean => !isComputed(column) && column.editable !== false

export function finiteNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

export function cellNumber(column: LineColumn, row: LineRow): number | undefined {
  if (!column.compute) return finiteNumber(row[column.key])
  try {
    return finiteNumber(column.compute(row))
  } catch {
    return undefined
  }
}

export function isBlank(value: unknown): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'number') return !Number.isFinite(value)
  return typeof value === 'string' && value.trim() === ''
}

export function validateCell(column: LineColumn, row: LineRow): LineError | null {
  if (!isEditable(column)) return null
  const value = row[column.key]
  if (isBlank(value)) return column.required ? 'required' : null
  if (column.type === 'number') {
    const parsed = finiteNumber(value)
    return parsed !== undefined && parsed < 0 ? 'negative' : null
  }
  if (column.type === 'select') return (column.options ?? []).some((option) => option.value === value) ? null : 'option'
  return null
}

export function rowsValid(columns: LineColumn[], rows: LineRow[]): boolean {
  return rows.every((row) => columns.every((column) => validateCell(column, row) === null))
}

export function columnTotal(column: LineColumn, rows: LineRow[]): number {
  return rows.reduce((sum, row) => sum + (cellNumber(column, row) ?? 0), 0)
}

export function selectText(column: LineColumn, value: unknown): string {
  if (typeof value !== 'string') return ''
  return column.options?.find((option) => option.value === value)?.label ?? ''
}

export function replaceCell(rows: LineRow[], index: number, key: string, value: unknown): LineRow[] {
  return rows.map((row, at) => (at === index ? { ...row, [key]: value } : row))
}

export function withoutRow(rows: LineRow[], index: number): LineRow[] {
  return rows.filter((_, at) => at !== index)
}

export function nextFocus(count: number, removed: number): number {
  if (count <= 1) return -1
  return removed < count - 1 ? removed : removed - 1
}
