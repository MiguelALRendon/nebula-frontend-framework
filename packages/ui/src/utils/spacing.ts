export const SPACE_MIN = 1
export const SPACE_MAX = 9
export const SPACE_DEFAULT = 4

export function spaceIndex(value: unknown, fallback: number = SPACE_DEFAULT): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.min(SPACE_MAX, Math.max(SPACE_MIN, Math.round(value)))
}

export const spaceVar = (value: unknown): string => `var(--sp-${spaceIndex(value)})`
