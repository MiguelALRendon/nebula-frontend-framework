import { describe, expect, it } from 'vitest'
import { formatList, formatShare } from '../src/utils/chartFormat'
import { formatNumber } from '../src/utils/region'

describe('formatShare', () => {
  it('da un porcentaje con un decimal y respeta la región', () => {
    expect(formatShare(0.1234)).toBe(formatNumber(0.1234, { style: 'percent', maximumFractionDigits: 1 }))
    expect(formatShare(0.5, 'us')).toBe(formatNumber(0.5, { style: 'percent', maximumFractionDigits: 1 }, { region: 'us' }))
  })
})

describe('formatList con caché', () => {
  it('crea un solo Intl.ListFormat por idioma', () => {
    const original = Intl.ListFormat
    const created: string[] = []
    class Spy extends original {
      constructor(locale?: string | string[], options?: Intl.ListFormatOptions) {
        super(locale, options)
        created.push(String(locale))
      }
    }
    Object.defineProperty(Intl, 'ListFormat', { value: Spy, configurable: true })
    try {
      formatList(['a', 'b'], 'fr-test')
      formatList(['c', 'd'], 'fr-test')
      expect(created).toEqual(['fr-test'])
    } finally {
      Object.defineProperty(Intl, 'ListFormat', { value: original, configurable: true })
    }
  })
})
