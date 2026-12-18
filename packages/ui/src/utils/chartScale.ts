export const CHART_HEIGHT = 240
export const CHART_MIN_WIDTH = 480
export const CHART_MARGIN = { top: 16, right: 56, bottom: 36, left: 56 }
export const CHART_TICKS = 5
export const CHART_TOP = CHART_MARGIN.top
export const CHART_BOTTOM = CHART_HEIGHT - CHART_MARGIN.bottom
export const CHART_ZONE = 24
export const MAX_MAGNITUDE = 1e15
export const MIN_POSITIVE = 1e-12
export const LABEL_SPAN = 56
export const LABEL_OFFSET = 16
export const AXIS_GAP = 8
export const AXIS_BASELINE = 4

const NICE_STEPS = [1, 2, 5, 10]
const TICK_PRECISION = 10

const warned = new Set<string>()

export function warnChart(message: string): void {
  if (warned.has(message)) return
  warned.add(message)
  console.warn(`[nebula] ${message}`)
}

export const resetChartWarnings = (): void => warned.clear()

export function isFiniteNumber(value: unknown): value is number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return false
  if (Math.abs(value) <= MAX_MAGNITUDE) return true
  warnChart(`un valor de la gráfica supera ±${MAX_MAGNITUDE} y se ignora`)
  return false
}

export const finiteOr = (value: unknown, fallback: number): number => (isFiniteNumber(value) ? value : fallback)

export const labelStep = (zone: number): number => (isFiniteNumber(zone) && zone > 0 ? Math.max(1, Math.ceil(LABEL_SPAN / zone)) : 1)

export function chartWidth(count: number, zone = CHART_ZONE): number {
  const zones = Number.isInteger(count) && count > 0 ? count : 0
  return Math.max(CHART_MIN_WIDTH, CHART_MARGIN.left + CHART_MARGIN.right + zones * zone)
}

export function linearScale(domain: readonly [number, number], range: readonly [number, number]): (value: number) => number {
  const [from, to] = domain
  const [start, end] = range
  if (!isFiniteNumber(from) || !isFiniteNumber(to) || from === to) return () => (start + end) / 2
  return (value) => (isFiniteNumber(value) ? start + ((value - from) / (to - from)) * (end - start) : start)
}

function niceStep(raw: number): number {
  const power = 10 ** Math.floor(Math.log10(raw))
  const fraction = raw / power
  return (NICE_STEPS.find((step) => fraction <= step) ?? 10) * power
}

export function niceTicks(min: number, max: number, count = CHART_TICKS): number[] {
  if (!isFiniteNumber(min) || !isFiniteNumber(max)) return [0, 1]
  const low = Math.min(min, max, ...(min === max ? [0] : []))
  const high = Math.max(min, max, ...(min === max ? [0] : []))
  if (low === high) return [0, 1]
  const segments = Math.max(1, Math.floor(finiteOr(count, CHART_TICKS)) - 1)
  const step = niceStep((high - low) / segments)
  if (!Number.isFinite(step) || step <= 0) return [0, 1]
  const first = Math.floor(low / step)
  const last = Math.ceil(high / step)
  return Array.from({ length: last - first + 1 }, (_, offset) => Number(((first + offset) * step).toPrecision(TICK_PRECISION)))
}

export function extent(values: readonly number[]): [number, number] {
  const finite = values.filter(isFiniteNumber)
  return finite.length === 0 ? [0, 0] : [Math.min(...finite), Math.max(...finite)]
}

export function stackSeries(series: readonly { values: readonly number[] }[], mode: 'absolute' | 'percent'): { start: number; end: number }[][] {
  const count = Math.max(0, ...series.map((entry) => entry.values.length))
  const clean = series.map((entry) => Array.from({ length: count }, (_, index) => (isFiniteNumber(entry.values[index]) ? Math.max(0, entry.values[index]) : 0)))
  const totals = Array.from({ length: count }, (_, index) => clean.reduce((sum, values) => sum + values[index], 0))
  const running = Array.from({ length: count }, () => 0)
  return clean.map((values) =>
    values.map((value, index) => {
      const divisor = mode === 'percent' ? totals[index] || 1 : 1
      const start = running[index] / divisor
      running[index] += value
      return { start, end: running[index] / divisor }
    }),
  )
}

export interface AxisScale {
  ticks: number[]
  y: (value: number) => number
}

export function axisScale(values: readonly number[], top: number, bottom: number, includeZero = false): AxisScale {
  const [low, high] = extent(values)
  const ticks = niceTicks(includeZero ? Math.min(low, 0) : low, includeZero ? Math.max(high, 0) : high)
  return { ticks, y: linearScale([ticks[0], ticks[ticks.length - 1]], [bottom, top]) }
}

export function polylineRuns(points: readonly ({ x: number; y: number } | undefined)[]): string[] {
  const runs: string[] = []
  let run: string[] = []
  for (const point of points) {
    if (point) run.push(`${point.x},${point.y}`)
    else if (run.length) runs.push(run.splice(0).join(' '))
  }
  if (run.length) runs.push(run.join(' '))
  return runs
}
