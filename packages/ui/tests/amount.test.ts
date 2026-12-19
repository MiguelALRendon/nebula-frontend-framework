import { describe, expect, it } from 'vitest'
import { formatAmount } from '../src/utils/amount'

describe('formatAmount', () => {
  it('formatea un número normal con la región', () => {
    expect(formatAmount(1234.5, false)).toBe('1,234.5')
  })
  it('un valor no finito se muestra como —', () => {
    expect(formatAmount(Infinity, false)).toBe('—')
    expect(formatAmount(NaN, true)).toBe('—')
  })
  it('desde 1e15 usa notación científica corta', () => {
    expect(formatAmount(1e308, false).length).toBeLessThan(15)
    expect(formatAmount(-1e308, true).length).toBeLessThan(20)
  })
  it('usa moneda con money', () => {
    expect(formatAmount(10, true)).toMatch(/10/)
  })
})
