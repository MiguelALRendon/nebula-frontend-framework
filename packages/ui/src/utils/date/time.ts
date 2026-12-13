import { isIso, pad2 } from './iso'

const MERIDIEM = /\s*([ap])\.?(?:\s*m\.?)?$/i

export function normalizeTime(text: string): string | null {
  const trimmed = text.trim()
  const meridiem = MERIDIEM.exec(trimmed)
  const clock = meridiem ? trimmed.slice(0, meridiem.index) : trimmed
  const colon = /^(\d{1,2}):(\d{2})$/.exec(clock)
  const compact = /^(\d{1,2})(\d{2})$/.exec(clock)
  const bare = meridiem ? /^(\d{1,2})()$/.exec(clock) : null
  const match = colon ?? compact ?? bare
  if (!match) return null
  let hours = Number(match[1])
  const minutes = Number(match[2])
  if (meridiem) {
    if (hours < 1 || hours > 12) return null
    hours = (hours % 12) + (meridiem[1].toLowerCase() === 'p' ? 12 : 0)
  }
  return hours < 24 && minutes < 60 ? `${pad2(hours)}:${pad2(minutes)}` : null
}

export function splitTime(time: string | undefined): { hour: number; minute: number } | null {
  const normalized = typeof time === 'string' ? normalizeTime(time) : null
  if (normalized === null || normalized !== time) return null
  return { hour: Number(normalized.slice(0, 2)), minute: Number(normalized.slice(3)) }
}

export function minuteOptions(step: number): number[] {
  const unit = Number.isInteger(step) && step >= 1 && step <= 59 ? step : 1
  return Array.from({ length: Math.ceil(60 / unit) }, (_, index) => index * unit)
}

export function isTimeDisabled(time: string, min?: string, max?: string): boolean {
  return (splitTime(min) !== null && time < min!) || (splitTime(max) !== null && time > max!)
}

const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/

function lowerBound(min: string | undefined): string | undefined {
  if (min !== undefined && DATE_TIME.test(min) && isIso(min.slice(0, 10)) && splitTime(min.slice(11))) return min
  return isIso(min) ? `${min}T00:00` : undefined
}

function upperBound(max: string | undefined): string | undefined {
  if (max !== undefined && DATE_TIME.test(max) && isIso(max.slice(0, 10)) && splitTime(max.slice(11))) return max
  return isIso(max) ? `${max}T23:59` : undefined
}

export function clampDateTime(value: string, min?: string, max?: string): string | null {
  const lower = lowerBound(min)
  const upper = upperBound(max)
  if (lower !== undefined && upper !== undefined && lower > upper) return null
  if (lower !== undefined && value < lower) return lower
  if (upper !== undefined && value > upper) return upper
  return value
}

export function snapTimeToStep(time: string, step: number): string {
  const parts = splitTime(time)
  if (!parts) return time
  const options = minuteOptions(step)
  const candidates = [...options, 60]
  const nearest = candidates.reduce((best, option) => (Math.abs(option - parts.minute) < Math.abs(best - parts.minute) ? option : best), candidates[0])
  if (nearest < 60) return `${pad2(parts.hour)}:${pad2(nearest)}`
  if (parts.hour === 23) return `23:${pad2(options[options.length - 1])}`
  return `${pad2(parts.hour + 1)}:00`
}
