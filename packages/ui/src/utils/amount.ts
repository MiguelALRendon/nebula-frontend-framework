import { formatMoney, formatNumber } from './region'

const SCIENTIFIC_FROM = 1e15
const OVERFLOW_MARK = '—'

export function formatAmount(value: number, money: boolean, region?: string): string {
  if (!Number.isFinite(value)) return OVERFLOW_MARK
  const options: Intl.NumberFormatOptions | undefined = Math.abs(value) >= SCIENTIFIC_FROM ? { notation: 'scientific', maximumFractionDigits: 2 } : undefined
  return money ? formatMoney(value, options, { region }) : formatNumber(value, options, { region })
}
