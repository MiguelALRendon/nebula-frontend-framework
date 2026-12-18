import type { IconName } from '../icons'
import { seriesColor } from './chartPalette'
import { isFiniteNumber } from './chartScale'
import type { ChartThreshold } from './chartTypes'
import { hasStatus, resolveStatus } from './status'

export interface ResolvedThreshold {
  label: string
  color: string
  from: number
  to: number
  upTo: number
  icon?: IconName
  statusKey?: string
}

export function resolveThresholds(thresholds: readonly ChartThreshold[], min: number, max: number): ResolvedThreshold[] {
  let from = min
  return thresholds
    .filter((threshold) => isFiniteNumber(threshold.upTo))
    .sort((a, b) => a.upTo - b.upTo)
    .map((threshold, index) => {
      const known = typeof threshold.status === 'string' && hasStatus(threshold.status)
      const status = known ? resolveStatus(threshold.status as string) : undefined
      const to = Math.min(max, Math.max(from, threshold.upTo))
      const resolved: ResolvedThreshold = {
        label: threshold.label,
        color: threshold.color?.trim() ? threshold.color : status ? `var(--${status.tone}-ic)` : seriesColor(index),
        from,
        to,
        upTo: threshold.upTo,
        icon: status?.icon as IconName | undefined,
        statusKey: status?.labelKey,
      }
      from = to
      return resolved
    })
}

export function activeThreshold(list: readonly ResolvedThreshold[], value: number): ResolvedThreshold | undefined {
  return list.find((threshold) => value <= threshold.upTo) ?? list[list.length - 1]
}
