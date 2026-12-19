import { clamp } from './number'

export interface GridPos {
  row: number
  col: number
}

export interface GridBounds {
  minRow: number
  maxRow: number
  maxCol: number
  page: number
}

export function posOf(element: HTMLElement): GridPos | null {
  const [row, col] = (element.dataset.cell ?? '').split('-').map(Number)
  return Number.isInteger(row) && Number.isInteger(col) ? { row, col } : null
}

export function gridMove(pos: GridPos, key: string, ctrl: boolean, bounds: GridBounds): GridPos | null {
  const { minRow, maxRow, maxCol } = bounds
  const page = Number.isFinite(bounds.page) ? Math.max(1, Math.floor(bounds.page)) : 1
  const at = (row: number, col: number): GridPos => ({ row: clamp(row, minRow, maxRow), col: clamp(col, 0, maxCol) })
  switch (key) {
    case 'ArrowUp':
      return at(pos.row - 1, pos.col)
    case 'ArrowDown':
      return at(pos.row + 1, pos.col)
    case 'ArrowLeft':
      return at(pos.row, pos.col - 1)
    case 'ArrowRight':
      return at(pos.row, pos.col + 1)
    case 'PageUp':
      return at(pos.row - page, pos.col)
    case 'PageDown':
      return at(pos.row + page, pos.col)
    case 'Home':
      return ctrl ? at(minRow, 0) : at(pos.row, 0)
    case 'End':
      return ctrl ? at(maxRow, maxCol) : at(pos.row, maxCol)
    default:
      return null
  }
}
