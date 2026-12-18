import { describe, expect, it } from 'vitest'
import { CHART_COLORS, hasColor, intensityScale, rampColor, seriesColor } from '../src/utils/chartPalette'

describe('seriesColor', () => {
  it('el color propio manda sobre el ciclo', () => {
    expect(seriesColor(0, '#123456')).toBe('#123456')
    expect(seriesColor(3, 'rebeccapurple')).toBe('rebeccapurple')
  })

  it('un color vacío o en blanco cae al ciclo', () => {
    expect(seriesColor(1, '')).toBe(CHART_COLORS[1])
    expect(seriesColor(1, '   ')).toBe(CHART_COLORS[1])
    expect(seriesColor(1, undefined)).toBe(CHART_COLORS[1])
  })

  it('ocho índices dan ocho colores distintos y el ciclo se repite', () => {
    const colors = Array.from({ length: 8 }, (_, index) => seriesColor(index))
    expect(new Set(colors).size).toBe(8)
    expect(seriesColor(8)).toBe(colors[0])
    expect(seriesColor(11)).toBe(colors[3])
  })

  it('un índice negativo, fraccionario o NaN usa el primero sin lanzar', () => {
    for (const index of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) expect(seriesColor(index)).toBe(CHART_COLORS[0])
  })

  it('solo referencia variables de tokens', () => {
    for (const color of CHART_COLORS) expect(color).toMatch(/^(var\(--[\w-]+\)|color-mix\(in srgb, var\(--[\w-]+\) \d+%, var\(--[\w-]+\)\))$/)
  })
})

describe('rampColor', () => {
  it('mezcla tokens existentes según la intensidad', () => {
    expect(rampColor(0)).toBe('color-mix(in srgb, var(--link) 0%, var(--card-sunken))')
    expect(rampColor(0.5)).toBe('color-mix(in srgb, var(--link) 50%, var(--card-sunken))')
    expect(rampColor(1)).toBe('color-mix(in srgb, var(--link) 100%, var(--card-sunken))')
  })

  it('recorta fuera de 0 a 1 y trata lo no finito como cero', () => {
    expect(rampColor(-4)).toBe(rampColor(0))
    expect(rampColor(7)).toBe(rampColor(1))
    for (const value of [Number.NaN, Number.POSITIVE_INFINITY * 0, Number.NEGATIVE_INFINITY]) expect(rampColor(value)).toBe(rampColor(0))
    expect(rampColor(Number.POSITIVE_INFINITY)).toBe(rampColor(0))
  })
})

describe('hasColor', () => {
  it('solo acepta texto con contenido', () => {
    expect(hasColor('red')).toBe(true)
    expect([hasColor(''), hasColor('  '), hasColor(undefined), hasColor(null), hasColor(3)]).toEqual([false, false, false, false, false])
  })
})

describe('intensityScale', () => {
  it('lleva el mínimo a 0 y el máximo a 1 ignorando lo no finito', () => {
    const scale = intensityScale([10, 20, Number.NaN, 30])
    expect([scale(10), scale(20), scale(30)]).toEqual([0, 0.5, 1])
  })

  it('con un solo valor distinto o sin datos devuelve 1', () => {
    expect(intensityScale([5, 5])(5)).toBe(1)
    expect(intensityScale([])(0)).toBe(1)
    expect(intensityScale([1e308, 3])(3)).toBe(1)
  })
})
