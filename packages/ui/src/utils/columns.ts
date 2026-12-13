import type { TableColumn } from './table'

export type ColumnChoice = Pick<TableColumn, 'key' | 'label'> & { visible: boolean; locked?: boolean }
export interface ColumnSelection {
  visible: string[]
  order: string[]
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
