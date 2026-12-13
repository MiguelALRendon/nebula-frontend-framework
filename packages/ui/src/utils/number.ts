export const PAGE_STEPS = 10

const finiteOrUndefined = (value: number | undefined): number | undefined => (typeof value === 'number' && Number.isFinite(value) ? value : undefined)

export function clamp(value: number, min?: number, max?: number): number {
  const lower = finiteOrUndefined(min)
  const upper = finiteOrUndefined(max)
  const effectiveUpper = lower !== undefined && upper !== undefined && lower > upper ? lower : upper
  let result = value
  if (effectiveUpper !== undefined && result > effectiveUpper) result = effectiveUpper
  if (lower !== undefined && result < lower) result = lower
  return result
}

export { finiteOrUndefined }
