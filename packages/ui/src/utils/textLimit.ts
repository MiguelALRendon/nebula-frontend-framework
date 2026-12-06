export type LimitLevel = 'normal' | 'warning' | 'error'

const WARNING_RATIO = 0.9

export function normalizeLimit(max: number | undefined): number | undefined {
  return typeof max === 'number' && Number.isFinite(max) && max >= 0 ? Math.floor(max) : undefined
}

export function clipText(text: string, max: number | undefined): string {
  const limit = normalizeLimit(max)
  if (limit === undefined || text.length <= limit) return text
  const cut = text.slice(0, limit)
  const last = cut.charCodeAt(cut.length - 1)
  return last >= 0xd800 && last <= 0xdbff ? cut.slice(0, -1) : cut
}

export function limitLevel(length: number, max: number | undefined): LimitLevel {
  const limit = normalizeLimit(max)
  if (limit === undefined) return 'normal'
  if (length >= limit) return 'error'
  return length >= limit * WARNING_RATIO ? 'warning' : 'normal'
}
