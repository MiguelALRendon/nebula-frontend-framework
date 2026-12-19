export const GANTT_VIEW_MODES = ['day', 'week', 'month'] as const

export type GanttViewMode = (typeof GANTT_VIEW_MODES)[number]

export interface GanttTask {
  id: string
  name: string
  start: string
  end: string
  progress?: number
  dependencies?: string[]
}

export interface GanttTaskChange {
  id: string
  start: string
  end: string
}

export interface GanttDependencyChange {
  id: string
  dependsOn: string
}

export type GanttErrorReason = 'invalid-task' | 'unknown-dependency' | 'dependency-cycle' | 'invalid-dependency' | 'too-many-tasks' | 'load-failed'

export interface EngineTask {
  id: string
  name: string
  start: string
  end: string
  progress: number
  dependencies: string[]
}

export interface EngineViewMode {
  name: string
  step: string
  padding: string
  column_width: number
  date_format: string
  snap_at: string
  lower_text: (date: Date, previous: Date | null) => string
  upper_text: (date: Date, previous: Date | null) => string
  thick_line?: (date: Date) => boolean
}

export interface EngineOptions {
  view_modes: EngineViewMode[]
  view_mode: string
  readonly: boolean
  popup: false
  today_button: false
  view_mode_select: false
  infinite_padding: false
  readonly_progress: true
  move_dependencies: false
  holidays: Record<string, never>
  scroll_to: 'start'
  language: string
  bar_height: number
  padding: number
  upper_header_height: number
  lower_header_height: number
  on_date_change: (task: EngineTask, start: Date, end: Date) => void
  on_click: (task: EngineTask) => void
}

export interface GanttEngine {
  $container: HTMLElement
  $svg: SVGSVGElement
  refresh(tasks: EngineTask[]): void
  update_options(options: Partial<EngineOptions>): void
  change_view_mode(name: string, keepPosition?: boolean): void
}

export type GanttEngineConstructor = new (host: HTMLElement, tasks: EngineTask[], options: Partial<EngineOptions>) => GanttEngine
