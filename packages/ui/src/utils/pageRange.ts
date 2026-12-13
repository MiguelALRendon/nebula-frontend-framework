import { clamp } from './number'

export const MIN_ROWS_FOR_PAGING = 5
const MAX_SLOTS = 7
const EDGE_SLOTS = 5

export type PageItem = number | 'before' | 'after'

export function pageCount(total: number, size: number): number {
  if (!(total > 0) || !(size >= 1)) return 1
  return Math.ceil(total / Math.floor(size))
}

export function clampPage(page: number, pages: number): number {
  return Number.isFinite(page) ? clamp(Math.trunc(page), 1, pages) : 1
}

const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index)

export function pageItems(page: number, pages: number): PageItem[] {
  if (pages <= MAX_SLOTS) return span(1, pages)
  if (page < EDGE_SLOTS) return [...span(1, EDGE_SLOTS), 'after', pages]
  if (page > pages - EDGE_SLOTS + 1) return [1, 'before', ...span(pages - EDGE_SLOTS + 1, pages)]
  return [1, 'before', page - 1, page, page + 1, 'after', pages]
}
