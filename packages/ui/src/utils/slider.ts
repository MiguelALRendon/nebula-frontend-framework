export interface SliderMark { value: number; label?: string }
export type SliderMarks = boolean | SliderMark[]
export type Thumb = 'lo' | 'hi'

const MAX_AUTO_MARKS = 100
const PAGE_STEPS = 10

export function decimalsOf(value: number): number {
  if (!Number.isFinite(value)) return 0
  const [mantissa, exponent] = String(value).split('e')
  const fraction = mantissa.split('.')[1]?.length ?? 0
  return Math.max(0, fraction - Number(exponent ?? 0))
}

export const precisionOf = (min: number, step: number): number => Math.min(20, Math.max(decimalsOf(min), decimalsOf(step)))

export const clamp = (value: number, lo: number, hi: number): number => Math.min(Math.max(value, lo), hi)

export const resolveMax = (min: number, max: number): number => (max > min ? max : min)

export function snapToStep(value: number, min: number, max: number, step: number): number {
  const top = resolveMax(min, max)
  if (!Number.isFinite(value)) return min
  if (!(step > 0)) return clamp(value, min, top)
  const snapped = Number((min + Math.round((value - min) / step) * step).toFixed(precisionOf(min, step)))
  return clamp(snapped, min, top)
}

export function toPercent(value: number, min: number, max: number): number {
  const top = resolveMax(min, max)
  if (top === min) return 0
  return clamp(((value - min) / (top - min)) * 100, 0, 100)
}

export function positionToValue(clientX: number, rect: { left: number; width: number }, min: number, max: number, step: number): number | null {
  if (!(rect.width > 0) || !Number.isFinite(clientX)) return null
  const ratio = clamp((clientX - rect.left) / rect.width, 0, 1)
  return snapToStep(min + ratio * (resolveMax(min, max) - min), min, max, step)
}

export function keyToValue(key: string, current: number, min: number, max: number, step: number): number | null {
  const unit = step > 0 ? step : 1
  const top = resolveMax(min, max)
  const base = Number.isFinite(current) ? current : min
  const moves: Record<string, number> = {
    ArrowRight: unit,
    ArrowUp: unit,
    ArrowLeft: -unit,
    ArrowDown: -unit,
    PageUp: unit * PAGE_STEPS,
    PageDown: -unit * PAGE_STEPS,
  }
  if (key === 'Home') return min
  if (key === 'End') return top
  if (!(key in moves)) return null
  return snapToStep(base + moves[key], min, max, step)
}

export function buildMarks(marks: SliderMarks | undefined, min: number, max: number, step: number): SliderMark[] {
  const top = resolveMax(min, max)
  if (Array.isArray(marks)) return marks.filter((mark) => Number.isFinite(mark.value) && mark.value >= min && mark.value <= top)
  if (marks !== true || !(step > 0) || top === min) return []
  const count = Math.floor((top - min) / step + 1e-9)
  if (count > MAX_AUTO_MARKS) return []
  const precision = precisionOf(min, step)
  return Array.from({ length: count + 1 }, (_, index) => ({ value: Number((min + index * step).toFixed(precision)) }))
}

export type Pair = [number, number]

export function normalizePair(pair: readonly number[] | undefined, min: number, max: number, minGap: number): Pair {
  const top = resolveMax(min, max)
  const [first, second] = pair ?? []
  const a = clamp(Number.isFinite(first) ? first : min, min, top)
  const b = clamp(Number.isFinite(second) ? second : top, min, top)
  const lo = Math.min(a, b)
  const hi = Math.max(a, b)
  const gap = Math.max(0, minGap)
  return hi - lo >= gap ? [lo, hi] : [lo, Math.min(top, lo + gap)]
}

export function moveThumb(pair: Pair, thumb: Thumb, value: number, min: number, max: number, minGap: number): Pair {
  const top = resolveMax(min, max)
  const gap = Math.max(0, minGap)
  if (thumb === 'lo') return [clamp(value, min, Math.max(min, pair[1] - gap)), pair[1]]
  return [pair[0], clamp(value, Math.min(top, pair[0] + gap), top)]
}

export function nearestThumb(value: number, pair: Pair): Thumb {
  const toLo = Math.abs(value - pair[0])
  const toHi = Math.abs(value - pair[1])
  if (toLo === toHi) return value < pair[0] ? 'lo' : 'hi'
  return toLo < toHi ? 'lo' : 'hi'
}
