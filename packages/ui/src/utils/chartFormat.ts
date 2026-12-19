import { formatNumber } from './region'

const SHARE_DIGITS = 1

const listFormats = new Map<string, Intl.ListFormat>()

export function formatList(items: string[], locale: string): string {
  let format = listFormats.get(locale)
  if (!format) {
    format = new Intl.ListFormat(locale, { style: 'long', type: 'conjunction' })
    listFormats.set(locale, format)
  }
  return format.format(items)
}

export const formatShare = (value: number, region?: string): string =>
  formatNumber(value, { style: 'percent', maximumFractionDigits: SHARE_DIGITS }, { region })
