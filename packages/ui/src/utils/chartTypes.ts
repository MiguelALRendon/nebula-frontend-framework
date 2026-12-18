export type ChartAxis = 'primary' | 'secondary'
export type StackMode = 'absolute' | 'percent'
export type StepKind = 'delta' | 'total'

export interface ChartSeries {
  id: string
  label: string
  values: number[]
  color?: string
  axis?: ChartAxis
  pointColors?: string[]
}

export interface ChartItem {
  id: string
  label: string
  value: number
  color?: string
}

export interface ChartStep extends ChartItem {
  kind?: StepKind
}

export interface ChartThreshold {
  upTo: number
  label: string
  color?: string
  status?: string
}

export interface ChartNode {
  id: string
  label: string
  value: number
  color?: string
  children?: ChartNode[]
}

export interface ChartPoint {
  id: string
  x: number
  y: number
  size?: number
  color?: string
  label?: string
}

export interface ChartDay {
  date: string
  value: number
  color?: string
}

export interface ChartCellSelection {
  row: number
  col: number
}

export interface RadarSelection {
  seriesId: string
  axis: number
}

export interface ChartLegendItem {
  id: string
  label: string
  color?: string
}

export interface ChartCell {
  start: number
  end: number
}

export interface ChartSelection {
  seriesId: string
  index: number
}

export interface ChartTooltipItem {
  id: string
  label: string
  value: string
  color: string
}

export const STACK_MODES: readonly StackMode[] = ['absolute', 'percent']

export const resolveStackMode = (value: unknown): StackMode => STACK_MODES.find((mode) => mode === value) ?? 'absolute'
