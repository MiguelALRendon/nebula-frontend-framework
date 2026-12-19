import { clamp, finiteOrUndefined } from './number'

export interface BoardWidget {
  id: string
  x: number
  y: number
  w: number
  h: number
  title?: string
}

export const DEFAULT_COLUMNS = 12
export const MAX_COLUMNS = 24
export const MAX_ROWS = 24
export const MAX_Y = 48

const overlaps = (a: BoardWidget, b: BoardWidget): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

export function columnCount(value: unknown): number {
  const count = finiteOrUndefined(value as number)
  return count === undefined ? DEFAULT_COLUMNS : clamp(Math.round(count), 1, MAX_COLUMNS)
}

export function snapToGrid(value: number, min: number, max: number): number {
  const finite = finiteOrUndefined(value)
  return finite === undefined ? min : clamp(Math.round(finite), min, max)
}

export function cellDelta(distance: number, size: number): number {
  if (!Number.isFinite(distance) || !Number.isFinite(size) || size <= 0) return 0
  return Math.round(distance / size)
}

const byPosition = (a: BoardWidget, b: BoardWidget): number => a.y - b.y || a.x - b.x

function settle(items: BoardWidget[], fixedId?: string): BoardWidget[] {
  const queue = [...items].sort((a, b) => Number(b.id === fixedId) - Number(a.id === fixedId) || byPosition(a, b))
  const placed = new Map<string, BoardWidget>()
  for (const item of queue) {
    let y = item.y
    for (;;) {
      const hits = [...placed.values()].filter((other) => overlaps(other, { ...item, y }))
      if (!hits.length) break
      y = Math.max(...hits.map((other) => other.y + other.h))
    }
    placed.set(item.id, { ...item, y })
  }
  return items.map((item) => placed.get(item.id)!)
}

function clean(raw: unknown, columns: number): BoardWidget | null {
  if (!raw || typeof raw !== 'object') return null
  const item = raw as Partial<BoardWidget>
  if (typeof item.id !== 'string' || item.id === '') return null
  const w = snapToGrid(item.w as number, 1, columns)
  return {
    ...item,
    id: item.id,
    w,
    h: snapToGrid(item.h as number, 1, MAX_ROWS),
    x: snapToGrid(item.x as number, 0, columns - w),
    y: snapToGrid(item.y as number, 0, MAX_Y),
  }
}

export function sanitizeLayout(items: unknown, columns: number, onDuplicate?: (id: string) => void): BoardWidget[] {
  if (!Array.isArray(items)) return []
  const seen = new Set<string>()
  const valid: BoardWidget[] = []
  for (const raw of items) {
    const widget = clean(raw, columns)
    if (!widget) continue
    if (seen.has(widget.id)) onDuplicate?.(widget.id)
    else valid.push(widget)
    seen.add(widget.id)
  }
  return settle(valid)
}

const replace = (items: BoardWidget[], id: string, change: Partial<BoardWidget>): BoardWidget[] =>
  items.map((item) => (item.id === id ? { ...item, ...change } : item))

export function moveWidget(items: BoardWidget[], id: string, x: number, y: number, columns: number): BoardWidget[] {
  const target = items.find((item) => item.id === id)
  if (!target) return items
  const moved = replace(items, id, { x: snapToGrid(x, 0, Math.max(0, columns - target.w)), y: snapToGrid(y, 0, MAX_Y) })
  return settle(moved, id)
}

export function resizeWidget(items: BoardWidget[], id: string, w: number, h: number, columns: number): BoardWidget[] {
  const target = items.find((item) => item.id === id)
  if (!target) return items
  const resized = replace(items, id, { w: snapToGrid(w, 1, Math.max(1, columns - target.x)), h: snapToGrid(h, 1, MAX_ROWS) })
  return settle(resized, id)
}

export const stackOrder = (items: BoardWidget[]): BoardWidget[] => [...items].sort(byPosition)

export function reorderWidget(items: BoardWidget[], id: string, delta: -1 | 1, columns: number): BoardWidget[] {
  const order = stackOrder(items)
  const from = order.findIndex((item) => item.id === id)
  const to = from + delta
  if (from < 0 || to < 0 || to >= order.length) return items
  const [mine, other] = [order[from], order[to]]
  const swapped = items.map((item) => {
    if (item.id === mine.id) return { ...item, x: snapToGrid(other.x, 0, Math.max(0, columns - item.w)), y: other.y }
    if (item.id === other.id) return { ...item, x: snapToGrid(mine.x, 0, Math.max(0, columns - item.w)), y: mine.y }
    return item
  })
  return settle(swapped, id)
}

export function sameLayout(a: BoardWidget[], b: BoardWidget[]): boolean {
  return (
    a.length === b.length &&
    a.every((item, index) => item.id === b[index].id && item.x === b[index].x && item.y === b[index].y && item.w === b[index].w && item.h === b[index].h)
  )
}
