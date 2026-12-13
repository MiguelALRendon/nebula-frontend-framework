import { clamp } from './number'
import type { TableColumn } from './table'

export type ColumnChoice = Pick<TableColumn, 'key' | 'label'> & { visible: boolean; locked?: boolean }
export interface ColumnSelection {
  visible: string[]
  order: string[]
}

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  const target = clamp(to, 0, list.length - 1)
  if (from < 0 || from >= list.length || from === target) return list
  const next = [...list]
  next.splice(target, 0, ...next.splice(from, 1))
  return next
}

export function setVisible(list: ColumnChoice[], key: string, visible: boolean): ColumnChoice[] {
  return list.map((column) => (column.key === key ? { ...column, visible } : column))
}

export function isFixed(list: ColumnChoice[], column: ColumnChoice): boolean {
  return !!column.locked || (column.visible && list.filter((item) => item.visible).length === 1)
}

export function selectionOf(list: ColumnChoice[]): ColumnSelection {
  return { visible: list.filter((column) => column.visible).map((column) => column.key), order: list.map((column) => column.key) }
}
