import { describe, expect, it } from 'vitest'
import { addDays, dateFrom, DAYS_PER_WEEK, inRange, isIso, MIN_ISO, pad2, parseIso, startOfWeek, toIso, weekdayOffset } from '../src/utils/date/iso'
import { addMonths, monthCells, monthIso, parseMonth } from '../src/utils/date/month'
import { clampDateTime, snapTimeToStep, isTimeDisabled, minuteOptions, normalizeTime, splitTime } from '../src/utils/date/time'
import { isDisabled, orderRange, rangeShortcut } from '../src/utils/date/range'

describe('toIso y parseIso', () => {
  it('ida y vuelta de una fecha normal', () => {
    expect(toIso(new Date(2026, 2, 5, 12))).toBe('2026-03-05')
    expect(toIso(parseIso('2026-03-05')!)).toBe('2026-03-05')
  })

  it('el 29 de febrero existe solo en año bisiesto', () => {
    expect(parseIso('2028-02-29')).not.toBeNull()
    expect(parseIso('2026-02-29')).toBeNull()
    expect(parseIso('1900-02-29')).toBeNull()
    expect(parseIso('2000-02-29')).not.toBeNull()
  })

  it.each(['', '2026-13-01', '2026-00-10', '2026-04-31', '2026-4-5', '26-04-05', '2026-04-05T10:00', 'hola', ' 2026-04-05', '2026/04/05'])(
    '%j no es una fecha ISO',
    (text) => {
      expect(parseIso(text)).toBeNull()
      expect(isIso(text)).toBe(false)
    },
  )

  it('un valor indefinido no es fecha', () => {
    expect(parseIso(undefined)).toBeNull()
    expect(isIso(undefined)).toBe(false)
  })

  it('años de menos de cuatro dígitos se rellenan', () => {
    expect(toIso(new Date(2026, 0, 1))).toBe('2026-01-01')
    expect(parseIso('0099-01-01')).not.toBeNull()
  })

  it('la zona horaria no cambia el día calculado', () => {
    expect(toIso(parseIso('2026-12-31')!)).toBe('2026-12-31')
    expect(parseIso('2026-01-01')!.getHours()).toBe(12)
  })
})

describe('addDays y addMonths', () => {
  it('cruza mes y año', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-01-01', -1)).toBe('2025-12-31')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01')
  })

  it('una fecha inválida se devuelve igual', () => {
    expect(addDays('nada', 3)).toBe('nada')
  })

  it('suma meses con cambio de año', () => {
    expect(addMonths(2026, 11, 1)).toEqual({ year: 2027, month: 0 })
    expect(addMonths(2026, 0, -1)).toEqual({ year: 2025, month: 11 })
    expect(addMonths(2026, 5, 0)).toEqual({ year: 2026, month: 5 })
    expect(addMonths(2026, 5, 25)).toEqual({ year: 2028, month: 6 })
    expect(addMonths(2026, 5, -30)).toEqual({ year: 2023, month: 11 })
  })
})

describe('monthCells', () => {
  it('febrero bisiesto tiene 29 días y empieza en su día de la semana', () => {
    const cells = monthCells(2028, 1, 1)
    expect(cells.filter(Boolean)).toHaveLength(29)
    expect(cells.indexOf('2028-02-01')).toBe(1)
    expect(cells.length % 7).toBe(0)
  })

  it('con domingo primero cambia el relleno inicial', () => {
    expect(monthCells(2026, 2, 0).indexOf('2026-03-01')).toBe(0)
    expect(monthCells(2026, 2, 1).indexOf('2026-03-01')).toBe(6)
  })

  it('un mes de cuatro semanas exactas no agrega filas vacías', () => {
    const cells = monthCells(2026, 1, 0)
    expect(cells).toHaveLength(28)
    expect(cells.every(Boolean)).toBe(true)
  })

  it('diciembre llega al 31 sin salirse', () => {
    const cells = monthCells(2026, 11, 1).filter(Boolean)
    expect(cells[0]).toBe('2026-12-01')
    expect(cells[cells.length - 1]).toBe('2026-12-31')
  })
})

describe('isDisabled y orderRange', () => {
  it('respeta min y max inclusivos', () => {
    expect(isDisabled('2026-03-09', '2026-03-10', undefined)).toBe(true)
    expect(isDisabled('2026-03-10', '2026-03-10', '2026-03-20')).toBe(false)
    expect(isDisabled('2026-03-20', '2026-03-10', '2026-03-20')).toBe(false)
    expect(isDisabled('2026-03-21', '2026-03-10', '2026-03-20')).toBe(true)
  })

  it('un límite que no es ISO se ignora', () => {
    expect(isDisabled('2026-03-09', 'mañana', 'ayer')).toBe(false)
  })

  it('con min mayor que max todo queda deshabilitado', () => {
    expect(isDisabled('2026-03-15', '2026-03-20', '2026-03-10')).toBe(true)
    expect(isDisabled('2026-03-05', '2026-03-20', '2026-03-10')).toBe(true)
  })

  it('ordena un rango invertido y conserva uno ordenado', () => {
    expect(orderRange('2026-03-20', '2026-03-10')).toEqual({ start: '2026-03-10', end: '2026-03-20' })
    expect(orderRange('2026-03-10', '2026-03-20')).toEqual({ start: '2026-03-10', end: '2026-03-20' })
    expect(orderRange('2026-03-10', '2026-03-10')).toEqual({ start: '2026-03-10', end: '2026-03-10' })
  })
})

describe('rangeShortcut', () => {
  it('este mes va del primer al último día', () => {
    expect(rangeShortcut('thisMonth', '2026-03-15')).toEqual({ start: '2026-03-01', end: '2026-03-31' })
    expect(rangeShortcut('thisMonth', '2028-02-10')).toEqual({ start: '2028-02-01', end: '2028-02-29' })
    expect(rangeShortcut('thisMonth', '2026-12-31')).toEqual({ start: '2026-12-01', end: '2026-12-31' })
  })

  it('últimos 30 días va de hoy menos 29 a hoy', () => {
    expect(rangeShortcut('last30Days', '2026-03-15')).toEqual({ start: '2026-02-14', end: '2026-03-15' })
    expect(rangeShortcut('last30Days', '2026-01-10')).toEqual({ start: '2025-12-12', end: '2026-01-10' })
  })
})

describe('meses, horas y minutos', () => {
  it('monthIso y parseMonth son inversas y validan', () => {
    expect(monthIso(2026, 2)).toBe('2026-03')
    expect(parseMonth('2026-03')).toEqual({ year: 2026, month: 2 })
    expect(parseMonth('2026-00')).toBeNull()
    expect(parseMonth('2026-13')).toBeNull()
    expect(parseMonth('2026-3')).toBeNull()
    expect(parseMonth(undefined)).toBeNull()
    expect(parseMonth('2026-03-01')).toBeNull()
  })

  it.each([
    ['1430', '14:30'],
    ['930', '09:30'],
    ['9:05', '09:05'],
    ['14:30', '14:30'],
    [' 0000 ', '00:00'],
    ['2359', '23:59'],
  ])('%j se normaliza a %s', (text, expected) => {
    expect(normalizeTime(text)).toBe(expected)
  })

  it.each(['', '2400', '1260', '24:00', '12:60', '1', '12', '99', 'ab:cd', '1430a', '12:5', '123456', '-1430'])('%j no es una hora', (text) => {
    expect(normalizeTime(text)).toBeNull()
  })

  it('splitTime solo acepta el formato exacto', () => {
    expect(splitTime('09:30')).toEqual({ hour: 9, minute: 30 })
    expect(splitTime('9:30')).toBeNull()
    expect(splitTime('0930')).toBeNull()
    expect(splitTime(undefined)).toBeNull()
    expect(splitTime('')).toBeNull()
  })

  it('pad2 rellena a dos dígitos', () => {
    expect(pad2(5)).toBe('05')
    expect(pad2(12)).toBe('12')
  })

  it('los minutos siguen el paso, aunque no divida 60', () => {
    expect(minuteOptions(15)).toEqual([0, 15, 30, 45])
    expect(minuteOptions(7)).toEqual([0, 7, 14, 21, 28, 35, 42, 49, 56])
    expect(minuteOptions(1)).toHaveLength(60)
    expect(minuteOptions(30)).toEqual([0, 30])
  })

  it.each([0, -5, 60, 100, 2.5, Number.NaN])('un paso %s se trata como 1', (step) => {
    expect(minuteOptions(step)).toHaveLength(60)
  })

  it('los límites de hora son inclusivos y se ignoran si no son válidos', () => {
    expect(isTimeDisabled('08:59', '09:00', '17:00')).toBe(true)
    expect(isTimeDisabled('09:00', '09:00', '17:00')).toBe(false)
    expect(isTimeDisabled('17:00', '09:00', '17:00')).toBe(false)
    expect(isTimeDisabled('17:01', '09:00', '17:00')).toBe(true)
    expect(isTimeDisabled('03:00', 'x', 'y')).toBe(false)
    expect(isTimeDisabled('03:00', undefined, undefined)).toBe(false)
  })
})

describe('clampDateTime', () => {
  const MIN = '2026-03-10T09:00'
  const MAX = '2026-03-20T17:30'

  it('un valor dentro de los límites queda igual', () => {
    expect(clampDateTime('2026-03-15T08:00', MIN, MAX)).toBe('2026-03-15T08:00')
  })

  it('antes del mínimo sube al mínimo y después del máximo baja al máximo', () => {
    expect(clampDateTime('2026-03-10T08:00', MIN, MAX)).toBe(MIN)
    expect(clampDateTime('2026-03-20T18:00', MIN, MAX)).toBe(MAX)
    expect(clampDateTime('2026-03-09T23:59', MIN, MAX)).toBe(MIN)
    expect(clampDateTime('2026-03-21T00:00', MIN, MAX)).toBe(MAX)
  })

  it('los límites son inclusivos', () => {
    expect(clampDateTime(MIN, MIN, MAX)).toBe(MIN)
    expect(clampDateTime(MAX, MIN, MAX)).toBe(MAX)
  })

  it('un límite solo con fecha abarca el día completo', () => {
    expect(clampDateTime('2026-03-10T00:00', '2026-03-10', undefined)).toBe('2026-03-10T00:00')
    expect(clampDateTime('2026-03-09T23:59', '2026-03-10', undefined)).toBe('2026-03-10T00:00')
    expect(clampDateTime('2026-03-20T23:59', undefined, '2026-03-20')).toBe('2026-03-20T23:59')
    expect(clampDateTime('2026-03-21T00:00', undefined, '2026-03-20')).toBe('2026-03-20T23:59')
  })

  it('con min mayor que max no hay valor posible', () => {
    expect(clampDateTime('2026-03-15T10:00', MAX, MIN)).toBeNull()
  })

  it('límites inválidos o ausentes se ignoran', () => {
    expect(clampDateTime('2026-03-15T10:00', undefined, undefined)).toBe('2026-03-15T10:00')
    expect(clampDateTime('2026-03-15T10:00', 'mañana', 'ayer')).toBe('2026-03-15T10:00')
    expect(clampDateTime('2026-03-15T10:00', '2026-03-10T25:00', '2026-13-01T10:00')).toBe('2026-03-15T10:00')
  })
})

describe('snapTimeToStep', () => {
  it.each([
    ['14:37', 15, '14:30'],
    ['14:38', 15, '14:45'],
    ['14:30', 15, '14:30'],
    ['14:53', 15, '15:00'],
    ['23:52', 15, '23:45'],
    ['09:07', 1, '09:07'],
    ['09:04', 10, '09:00'],
    ['09:05', 10, '09:00'],
    ['09:06', 10, '09:10'],
    ['00:59', 30, '01:00'],
    ['23:59', 30, '23:30'],
  ])('%s con paso %s da %s', (time, step, expected) => {
    expect(snapTimeToStep(time, step)).toBe(expected)
  })

  it('un paso inválido se trata como 1 y un texto que no es hora no cambia', () => {
    expect(snapTimeToStep('10:11', 0)).toBe('10:11')
    expect(snapTimeToStep('mañana', 15)).toBe('mañana')
  })
})

describe('dateFrom', () => {
  it('toma una fecha ISO sin hora como mediodía local y rechaza un día inexistente', () => {
    expect([dateFrom('2026-03-01').getDate(), dateFrom('2026-03-01').getHours()]).toEqual([1, 12])
    expect(Number.isNaN(dateFrom('2026-02-30').getTime())).toBe(true)
  })

  it('deja el resto a Date', () => {
    expect(dateFrom(0).getTime()).toBe(0)
    expect(dateFrom('2026-03-01T10:30:00').getHours()).toBe(10)
  })
})

describe('semana y rango compartidos', () => {
  it('la semana empieza en lunes o domingo segun la region', () => {
    expect(startOfWeek('2026-12-16', 1)).toBe('2026-12-14')
    expect(startOfWeek('2026-12-16', 0)).toBe('2026-12-13')
    expect(startOfWeek('2026-12-14', 1)).toBe('2026-12-14')
    expect(startOfWeek('2026-12-13', 1)).toBe('2026-12-07')
    expect(startOfWeek('basura', 1)).toBe('basura')
  })

  it('el desfase de dia respeta el primer dia', () => {
    expect(weekdayOffset(0, 1)).toBe(6)
    expect(weekdayOffset(1, 1)).toBe(0)
    expect(weekdayOffset(6, 0)).toBe(6)
    expect(DAYS_PER_WEEK).toBe(7)
  })

  it('inRange exige fecha valida desde el ano 1000', () => {
    expect(MIN_ISO).toBe('1000-01-01')
    expect(inRange('1000-01-01')).toBe(true)
    expect(inRange('0999-12-31')).toBe(false)
    expect(inRange('2026-02-30')).toBe(false)
    expect(inRange(undefined)).toBe(false)
  })
})
