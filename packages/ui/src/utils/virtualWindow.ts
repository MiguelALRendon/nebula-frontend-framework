export interface WindowInput {
  scrollTop: number
  rowHeight: number
  height: number
  overscan: number
  count: number
}

export interface WindowRange {
  start: number
  end: number
}

const whole = (value: number, fallback: number): number => (Number.isFinite(value) ? Math.max(0, Math.floor(value)) : fallback)

export function windowRange(input: WindowInput): WindowRange {
  const count = whole(input.count, 0)
  if (count === 0) return { start: 0, end: 0 }
  const overscan = whole(input.overscan, 0)
  if (!(input.rowHeight > 0)) return { start: 0, end: Math.min(count, overscan) }
  const scrollTop = Number.isFinite(input.scrollTop) ? Math.max(0, input.scrollTop) : 0
  const first = Math.min(Math.floor(scrollTop / input.rowHeight), count - 1)
  const start = Math.max(0, first - overscan)
  const size = Math.ceil(Math.max(0, input.height) / input.rowHeight) + 2 * overscan
  return { start, end: Math.min(count, start + size) }
}

export function revealRow(index: number, scrollTop: number, rowHeight: number, viewport: number): number {
  const top = index * rowHeight
  const bottom = top + rowHeight
  if (top < scrollTop) return top
  if (bottom > scrollTop + viewport) return Math.max(0, bottom - viewport)
  return scrollTop
}

export function maxScroll(count: number, rowHeight: number, viewport: number): number {
  return Math.max(0, count * rowHeight - viewport)
}
