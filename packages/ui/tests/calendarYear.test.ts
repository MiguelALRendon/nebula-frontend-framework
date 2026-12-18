import { describe, expect, it } from 'vitest'
import { calendarYear, isoDate, parseIsoDate } from '../src/utils/calendarYear'

describe('parseIsoDate', () => {
  it('acepta una fecha válida y la fija al mediodía', () => {
    const date = parseIsoDate('2024-02-29')!
    expect([date.getFullYear(), date.getMonth(), date.getDate(), date.getHours()]).toEqual([2024, 1, 29, 12])
  })

  it('rechaza formatos, ruedas de calendario y tipos que no son texto', () => {
    for (const value of ['2025-02-29', '2025-13-01', '2025-00-10', '2025-04-31', '2025-1-1', '25-01-01', 'hola', '', null, undefined, 20250101]) {
      expect(parseIsoDate(value)).toBeNull()
    }
  })
})

describe('isoDate', () => {
  it('rellena mes, día y año con ceros', () => {
    expect(isoDate(new Date(2025, 0, 5, 12))).toBe('2025-01-05')
  })
})

describe('calendarYear', () => {
  it('un año no válido devuelve vacío', () => {
    for (const year of [Number.NaN, 12.5, 999, 10000, -3]) expect(calendarYear(year, 1)).toEqual([])
  })

  it('un año bisiesto tiene 366 días y uno común 365', () => {
    expect(calendarYear(2024, 1)).toHaveLength(366)
    expect(calendarYear(2025, 1)).toHaveLength(365)
    expect(calendarYear(2025, 1).some((day) => day.date === '2025-02-29')).toBe(false)
    expect(calendarYear(2024, 1).some((day) => day.date === '2024-02-29')).toBe(true)
  })

  it('el primer día de la semana mueve el 1 de enero de fila', () => {
    expect(calendarYear(2025, 1)[0]).toMatchObject({ date: '2025-01-01', week: 0, row: 2 })
    expect(calendarYear(2025, 0)[0]).toMatchObject({ date: '2025-01-01', week: 0, row: 3 })
    expect(calendarYear(2024, 1)[0].row).toBe(0)
  })

  it('cada semana tiene siete filas y el último día cae en la última semana', () => {
    const days = calendarYear(2025, 0)
    expect(days[3]).toMatchObject({ week: 0, row: 6 })
    expect(days[4]).toMatchObject({ week: 1, row: 0 })
    expect(Math.max(...days.map((day) => day.week))).toBe(52)
    expect(days[days.length - 1]).toMatchObject({ date: '2025-12-31', month: 11 })
  })
})
