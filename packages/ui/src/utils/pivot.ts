export type PivotAggregate = 'sum' | 'count' | 'avg' | 'min' | 'max'

export interface PivotOptions {
  rowFields: string[]
  colFields: string[]
  valueField: string
  aggregate: PivotAggregate
  maxColumns?: number
}

export interface PivotHead {
  key: string
  values: string[]
  label: string
}

export interface PivotResult {
  rowHeads: PivotHead[]
  colHeads: PivotHead[]
  cells: (number | null)[][]
  rowTotals: (number | null)[]
  colTotals: (number | null)[]
  grandTotal: number | null
  truncated: boolean
}

interface Stats {
  count: number
  numbers: number
  sum: number
  min: number
  max: number
}

export const PIVOT_AGGREGATES: PivotAggregate[] = ['sum', 'count', 'avg', 'min', 'max']
export const PIVOT_MAX_COLUMNS = 200

const textOf = (value: unknown): string => (value === null || value === undefined ? '' : String(value))

function numberOf(value: unknown): number | undefined {
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined
  if (typeof value !== 'string' || value.trim() === '') return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

const emptyStats = (): Stats => ({ count: 0, numbers: 0, sum: 0, min: Infinity, max: -Infinity })

function add(stats: Stats, value: number | undefined): void {
  stats.count += 1
  if (value === undefined) return
  stats.numbers += 1
  stats.sum += value
  stats.min = Math.min(stats.min, value)
  stats.max = Math.max(stats.max, value)
}

function merge(target: Stats, source: Stats): void {
  target.count += source.count
  target.numbers += source.numbers
  target.sum += source.sum
  target.min = Math.min(target.min, source.min)
  target.max = Math.max(target.max, source.max)
}

function finish(stats: Stats, aggregate: PivotAggregate): number | null {
  if (aggregate === 'count') return stats.count
  if (aggregate === 'sum') return stats.sum
  if (stats.numbers === 0) return null
  if (aggregate === 'avg') return stats.sum / stats.numbers
  return aggregate === 'min' ? stats.min : stats.max
}

function headOf(values: unknown[]): PivotHead {
  const texts = values.map(textOf)
  return { key: JSON.stringify(values.map((value) => value ?? null)), values: texts, label: texts.join(' / ') }
}

export function buildPivot(rows: Record<string, unknown>[], options: PivotOptions): PivotResult {
  const { rowFields, colFields, valueField, aggregate } = options
  const maxColumns = options.maxColumns ?? PIVOT_MAX_COLUMNS
  const rowHeads: PivotHead[] = []
  const colHeads: PivotHead[] = []
  const rowIndex = new Map<string, number>()
  const colIndex = new Map<string, number>()
  const cellStats = new Map<string, Stats>()

  for (const row of rows) {
    if (!row || typeof row !== 'object') continue
    const rowHead = headOf(rowFields.map((field) => row[field]))
    const colHead = headOf(colFields.map((field) => row[field]))
    if (!rowIndex.has(rowHead.key)) {
      rowIndex.set(rowHead.key, rowHeads.length)
      rowHeads.push(rowHead)
    }
    if (!colIndex.has(colHead.key)) {
      colIndex.set(colHead.key, colHeads.length)
      colHeads.push(colHead)
    }
    const at = `${rowIndex.get(rowHead.key)}:${colIndex.get(colHead.key)}`
    const stats = cellStats.get(at) ?? emptyStats()
    cellStats.set(at, stats)
    add(stats, numberOf(row[valueField]))
  }

  const shown = colFields.length === 0 ? 0 : Math.min(colHeads.length, Math.max(0, maxColumns))
  const colStats = colHeads.map(emptyStats)
  const rowStats = rowHeads.map(emptyStats)
  const grand = emptyStats()
  const cells: (number | null)[][] = rowHeads.map(() => new Array<number | null>(shown).fill(null))
  for (const [at, stats] of cellStats) {
    const [r, c] = at.split(':').map(Number)
    merge(rowStats[r], stats)
    merge(colStats[c], stats)
    merge(grand, stats)
    if (c < shown) cells[r][c] = finish(stats, aggregate)
  }

  return {
    rowHeads,
    colHeads: colHeads.slice(0, shown),
    cells,
    rowTotals: rowStats.map((stats) => finish(stats, aggregate)),
    colTotals: colStats.slice(0, shown).map((stats) => finish(stats, aggregate)),
    grandTotal: finish(grand, aggregate),
    truncated: colFields.length > 0 && colHeads.length > shown,
  }
}
