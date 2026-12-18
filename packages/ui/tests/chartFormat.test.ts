import { describe, expect, it } from 'vitest'
import { formatShare } from '../src/utils/chartFormat'
import { formatNumber } from '../src/utils/region'

describe('formatShare', () => {
  it('da un porcentaje con un decimal y respeta la región', () => {
    expect(formatShare(0.1234)).toBe(formatNumber(0.1234, { style: 'percent', maximumFractionDigits: 1 }))
    expect(formatShare(0.5, 'us')).toBe(formatNumber(0.5, { style: 'percent', maximumFractionDigits: 1 }, { region: 'us' }))
  })
})
