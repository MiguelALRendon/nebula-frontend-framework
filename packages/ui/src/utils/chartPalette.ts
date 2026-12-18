import { isFiniteNumber } from './chartScale'

export const CHART_COLORS: readonly string[] = [
  'var(--link)',
  'var(--info-ic)',
  'var(--warning-ic)',
  'var(--error-ic)',
  'var(--success-ic)',
  'color-mix(in srgb, var(--info-ic) 50%, var(--error-ic))',
  'color-mix(in srgb, var(--warning-ic) 50%, var(--success-ic))',
  'var(--text-2)',
]

export const hasColor = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

export function seriesColor(index: number, override?: string): string {
  if (hasColor(override)) return override
  const position = Number.isInteger(index) && index >= 0 ? index : 0
  return CHART_COLORS[position % CHART_COLORS.length]
}

export function intensityScale(values: readonly number[]): (value: number) => number {
  const finite = values.filter(isFiniteNumber)
  const low = finite.length === 0 ? 0 : Math.min(...finite)
  const high = finite.length === 0 ? 0 : Math.max(...finite)
  return (value) => (high === low ? 1 : (value - low) / (high - low))
}

const PERCENT = 100

export function rampColor(t: number): string {
  const share = Number.isFinite(t) ? Math.round(Math.min(1, Math.max(0, t)) * PERCENT) : 0
  return `color-mix(in srgb, var(--link) ${share}%, var(--card-sunken))`
}
