import { afterEach, describe, expect, it } from 'vitest'
import { stamp, toDate } from '../src/utils/stamp'
import { setRegion } from '../src/utils/region'

afterEach(() => setRegion('mx'))

describe('stamp', () => {
  it('lo que no es fecha da null', () => {
    for (const value of [null, undefined, {}, 'ayer', '', Number.NaN, true]) expect(stamp(value)).toBeNull()
  })

  it('acepta fecha, cadena y número y da ISO y texto regional', () => {
    const date = new Date('2026-12-04T15:30:00')
    for (const value of [date, '2026-12-04T15:30:00', date.getTime()]) expect(stamp(value)?.iso).toBe(date.toISOString())
    expect(stamp(date)?.text).toContain('04/12/2026')
    expect(stamp(date, 'us')?.text).toContain('12/04/2026')
  })

  it('una cadena de solo fecha cae el mismo día local', () => {
    expect(stamp('2026-12-04')?.text).toContain('04/12/2026')
  })

  it('la región activa cambia el texto', () => {
    const date = new Date('2026-12-04T15:30:00')
    const base = stamp(date)!.text
    setRegion('us')
    expect(stamp(date)!.text).not.toBe(base)
  })
})

describe('toDate', () => {
  it('devuelve la fecha para entradas válidas y null para el resto', () => {
    const date = new Date('2026-12-04T15:30:00')
    expect(toDate(date)?.getTime()).toBe(date.getTime())
    expect(toDate(date.getTime())?.getTime()).toBe(date.getTime())
    expect(toDate('2026-12-04')?.getDate()).toBe(4)
    for (const value of [null, 'ayer', new Date('x'), {}]) expect(toDate(value)).toBeNull()
  })
})
