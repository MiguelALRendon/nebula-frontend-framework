export const TODAY_ISO = '2026-11-20'
export const NOW = new Date(`${TODAY_ISO}T10:00:00`)

export function isoDaysFromToday(days: number): string {
  const date = new Date(`${TODAY_ISO}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
