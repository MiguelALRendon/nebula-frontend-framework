import { afterEach, describe, expect, it } from 'vitest'
import { registerRegion } from '../src/utils/region'
import { engineName, engineViewModes, readMetrics, type GanttMetrics } from '../src/utils/ganttView'

const metrics: GanttMetrics = { barHeight: 36, rowGap: 12, upperHeader: 44, lowerHeader: 36, dayWidth: 44, weekWidth: 24, monthWidth: 132 }
const at = (year: number, month: number, day: number) => new Date(year, month - 1, day)

describe('engineName', () => {
  it('traduce el modo al nombre de la biblioteca', () => {
    expect([engineName('day'), engineName('week'), engineName('month')]).toEqual(['Day', 'Week', 'Month'])
  })
})

describe('readMetrics', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('style')
  })

  it('usa los valores de reserva cuando no hay tokens', () => {
    expect(readMetrics(document.body)).toEqual(metrics)
  })

  it('lee las medidas de los tokens de densidad', () => {
    document.documentElement.style.cssText = '--h-control: 36px; --h-control-sm: 28px; --tap: 24px; --sp-3: 9px'
    expect(readMetrics(document.documentElement)).toEqual({
      barHeight: 28,
      rowGap: 9,
      upperHeader: 36,
      lowerHeader: 28,
      dayWidth: 36,
      weekWidth: 24,
      monthWidth: 108,
    })
  })

  it('descarta valores no numéricos o no positivos', () => {
    document.documentElement.style.cssText = '--h-control: auto; --h-control-sm: 0px; --tap: -4px'
    expect(readMetrics(document.documentElement)).toEqual(metrics)
  })
})

describe('engineViewModes', () => {
  it('pone primero el modo activo y conserva los tres', () => {
    expect(engineViewModes('month', 'mx', metrics).map((mode) => mode.name)).toEqual(['Month', 'Day', 'Week'])
    expect(engineViewModes('day', 'mx', metrics).map((mode) => mode.name)).toEqual(['Day', 'Week', 'Month'])
  })

  it('toma los anchos de columna y la altura de los tokens', () => {
    const modes = Object.fromEntries(engineViewModes('day', 'mx', metrics).map((mode) => [mode.name, mode]))
    expect([modes.Day.column_width, modes.Week.column_width, modes.Month.column_width]).toEqual([44, 24, 132])
    expect(modes.Day.snap_at).toBe('1d')
  })

  it('el encabezado superior sale en la primera columna aunque no cambie nada', () => {
    for (const mode of engineViewModes('day', 'mx', metrics)) expect(mode.upper_text(at(2026, 12, 18), null)).not.toBe('')
  })

  it('día: número de día y mes cuando cambia', () => {
    const day = engineViewModes('day', 'mx', metrics)[0]
    expect(day.lower_text(at(2026, 12, 7), null)).toBe('7')
    expect(day.upper_text(at(2026, 12, 7), at(2026, 12, 6))).toBe('')
    expect(day.upper_text(at(2026, 12, 1), at(2026, 11, 30))).toMatch(/diciembre/i)
  })

  it('semana: el inicio sale de la región', () => {
    const labelMx = engineViewModes('week', 'mx', metrics)[0].upper_text(at(2026, 12, 9), null)
    const labelUs = engineViewModes('week', 'us', metrics)[0].upper_text(at(2026, 12, 9), null)
    expect(labelMx).toMatch(/^7 dic/)
    expect(labelMx).toMatch(/13 dic$/)
    expect(labelUs).toMatch(/^6 dic/)
    expect(labelUs).toMatch(/12 dic$/)
  })

  it('semana: solo hay encabezado al cambiar de semana', () => {
    const week = engineViewModes('week', 'mx', metrics)[0]
    expect(week.upper_text(at(2026, 12, 9), at(2026, 12, 8))).toBe('')
    expect(week.upper_text(at(2026, 12, 14), at(2026, 12, 13))).not.toBe('')
    expect(engineViewModes('week', 'us', metrics)[0].upper_text(at(2026, 12, 13), at(2026, 12, 12))).not.toBe('')
  })

  it('la línea gruesa cae en el primer día de la semana de la región', () => {
    const [mx, us] = [engineViewModes('week', 'mx', metrics)[0], engineViewModes('week', 'us', metrics)[0]]
    expect([mx.thick_line?.(at(2026, 12, 7)), mx.thick_line?.(at(2026, 12, 6))]).toEqual([true, false])
    expect([us.thick_line?.(at(2026, 12, 6)), us.thick_line?.(at(2026, 12, 7))]).toEqual([true, false])
  })

  it('mes: abreviatura del mes y año al cambiar', () => {
    const month = engineViewModes('month', 'mx', metrics)[0]
    expect(month.lower_text(at(2026, 12, 1), null)).toMatch(/dic/i)
    expect(month.upper_text(at(2026, 1, 1), at(2025, 12, 1))).toBe('2026')
    expect(month.upper_text(at(2026, 2, 1), at(2026, 1, 1))).toBe('')
    expect(month.thick_line).toBeUndefined()
  })

  it('usa una región agregada con registerRegion', () => {
    registerRegion({ id: 'ar-test', locale: 'es-AR', currency: 'ARS', firstDayOfWeek: 0 })
    const week = engineViewModes('week', 'ar-test', metrics)[0]
    expect(week.upper_text(at(2026, 12, 9), null)).toMatch(/^6 dic/)
  })
})
