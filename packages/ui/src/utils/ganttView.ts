import { DAYS_PER_WEEK, parseIso, startOfWeek, toIso } from './date/iso'
import { formatDate, useRegion } from './region'
import type { EngineViewMode, GanttViewMode } from './ganttTypes'

export interface GanttMetrics {
  barHeight: number
  rowGap: number
  upperHeader: number
  lowerHeader: number
  dayWidth: number
  weekWidth: number
  monthWidth: number
}

const FALLBACK = { control: 44, small: 36, tap: 24, gap: 12 }
const MONTH_COLUMNS = 3
const ENGINE_NAMES: Record<GanttViewMode, string> = { day: 'Day', week: 'Week', month: 'Month' }

export const engineName = (mode: GanttViewMode): string => ENGINE_NAMES[mode]

export function readMetrics(element: Element): GanttMetrics {
  const style = getComputedStyle(element)
  const px = (name: string, fallback: number): number => {
    const value = Number.parseFloat(style.getPropertyValue(name))
    return Number.isFinite(value) && value > 0 ? value : fallback
  }
  const control = px('--h-control', FALLBACK.control)
  const small = px('--h-control-sm', FALLBACK.small)
  return {
    barHeight: small,
    rowGap: px('--sp-3', FALLBACK.gap),
    upperHeader: control,
    lowerHeader: small,
    dayWidth: control,
    weekWidth: px('--tap', FALLBACK.tap),
    monthWidth: control * MONTH_COLUMNS,
  }
}

export function engineViewModes(active: GanttViewMode, region: string | undefined, metrics: GanttMetrics): EngineViewMode[] {
  const context = { region }
  const first = useRegion(region).firstDayOfWeek
  const text = (date: Date, options: Intl.DateTimeFormatOptions) => formatDate(date, options, context)
  const weekStart = (date: Date) => parseIso(startOfWeek(toIso(date), first)) as Date
  const weekRange = (date: Date) => {
    const start = weekStart(date)
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + DAYS_PER_WEEK - 1)
    return `${text(start, { day: 'numeric', month: 'short' })} – ${text(end, { day: 'numeric', month: 'short' })}`
  }
  const dayNumber = (date: Date) => text(date, { day: 'numeric' })
  const thick = (date: Date) => date.getDay() === first
  const modes: Record<GanttViewMode, EngineViewMode> = {
    day: {
      name: 'Day',
      step: '1d',
      padding: '7d',
      column_width: metrics.dayWidth,
      date_format: 'YYYY-MM-DD',
      snap_at: '1d',
      lower_text: (date) => dayNumber(date),
      upper_text: (date, previous) => (!previous || date.getMonth() !== previous.getMonth() ? text(date, { month: 'long', year: 'numeric' }) : ''),
      thick_line: thick,
    },
    week: {
      name: 'Week',
      step: '1d',
      padding: '14d',
      column_width: metrics.weekWidth,
      date_format: 'YYYY-MM-DD',
      snap_at: '1d',
      lower_text: (date) => dayNumber(date),
      upper_text: (date, previous) => (!previous || weekStart(date).getTime() !== weekStart(previous).getTime() ? weekRange(date) : ''),
      thick_line: thick,
    },
    month: {
      name: 'Month',
      step: '1m',
      padding: '2m',
      column_width: metrics.monthWidth,
      date_format: 'YYYY-MM',
      snap_at: '1d',
      lower_text: (date) => text(date, { month: 'short' }),
      upper_text: (date, previous) => (!previous || date.getFullYear() !== previous.getFullYear() ? text(date, { year: 'numeric' }) : ''),
    },
  }
  return [modes[active], ...(Object.keys(modes) as GanttViewMode[]).filter((mode) => mode !== active).map((mode) => modes[mode])]
}
