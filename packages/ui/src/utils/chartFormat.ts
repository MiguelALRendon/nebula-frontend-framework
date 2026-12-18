import { formatNumber } from './region'

const SHARE_DIGITS = 1

export const formatShare = (value: number, region?: string): string =>
  formatNumber(value, { style: 'percent', maximumFractionDigits: SHARE_DIGITS }, { region })
