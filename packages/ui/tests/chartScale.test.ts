import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  axisScale,
  chartWidth,
  CHART_MARGIN,
  CHART_MIN_WIDTH,
  CHART_ZONE,
  extent,
  finiteOr,
  isFiniteNumber,
  labelStep,
  linearScale,
  MAX_MAGNITUDE,
  niceTicks,
  polylineRuns,
  resetChartWarnings,
  stackSeries,
  warnChart,
} from '../src/utils/chartScale'

describe('linearScale', () => {
  it('con dominio plano o no finito devuelve el centro del rango', () => {
    expect(linearScale([5, 5], [0, 100])(5)).toBe(50)
    expect(linearScale([Number.NaN, 5], [0, 100])(1)).toBe(50)
    expect(linearScale([0, Number.POSITIVE_INFINITY], [0, 100])(1)).toBe(50)
  })

  it('un valor no finito cae al inicio del rango', () => {
    const scale = linearScale([0, 10], [100, 0])
    expect(scale(Number.NaN)).toBe(100)
    expect(scale(Number.POSITIVE_INFINITY)).toBe(100)
  })

  it('interpola y admite rangos invertidos', () => {
    const scale = linearScale([0, 10], [100, 0])
    expect([scale(0), scale(5), scale(10), scale(20)]).toEqual([100, 50, 0, -100])
  })
})

describe('niceTicks', () => {
  it('sin números válidos o con un solo valor devuelve una escala usable', () => {
    expect(niceTicks(Number.NaN, 3)).toEqual([0, 1])
    expect(niceTicks(0, 0)).toEqual([0, 1])
    expect(niceTicks(5, 5)).toEqual([0, 2, 4, 6])
    expect(niceTicks(-4, -4)).toEqual([-4, -3, -2, -1, 0])
  })

  it('redondea a pasos 1, 2, 5 y 10 y acepta extremos invertidos', () => {
    expect(niceTicks(100, 0)).toEqual(niceTicks(0, 100))
    expect(niceTicks(0, 7)).toEqual([0, 2, 4, 6, 8])
    expect(niceTicks(-3, 3, 4)).toEqual([-4, -2, 0, 2, 4])
  })

  it('un conteo no válido usa el predeterminado y no deja flotantes sucios', () => {
    expect(niceTicks(0, 1, Number.NaN)).toEqual(niceTicks(0, 1))
    expect(niceTicks(0, 1, 0)).toEqual([0, 1])
  })
})

describe('extent y finiteOr', () => {
  it('ignora lo no finito', () => {
    expect(extent([])).toEqual([0, 0])
    expect(extent([Number.NaN, Number.POSITIVE_INFINITY])).toEqual([0, 0])
    expect(extent([3, Number.NaN, -2, 8])).toEqual([-2, 8])
    expect(finiteOr(Number.NaN, 7)).toBe(7)
    expect(finiteOr(2, 7)).toBe(2)
  })
})

describe('chartWidth', () => {
  it('nunca baja del mínimo y reserva una zona de 24 por categoría', () => {
    expect(chartWidth(0)).toBe(CHART_MIN_WIDTH)
    expect(chartWidth(-3)).toBe(CHART_MIN_WIDTH)
    expect(chartWidth(1.5)).toBe(CHART_MIN_WIDTH)
    expect(chartWidth(100)).toBe(CHART_MARGIN.left + CHART_MARGIN.right + 100 * CHART_ZONE)
  })
})

describe('stackSeries', () => {
  it('sin series o sin valores no lanza', () => {
    expect(stackSeries([], 'absolute')).toEqual([])
    expect(stackSeries([{ values: [] }], 'percent')).toEqual([[]])
  })

  it('acumula en valores absolutos y trata lo negativo y lo no finito como cero', () => {
    const [a, b] = stackSeries([{ values: [2, -1, Number.NaN] }, { values: [3, 4, 5] }], 'absolute')
    expect(a).toEqual([
      { start: 0, end: 2 },
      { start: 0, end: 0 },
      { start: 0, end: 0 },
    ])
    expect(b.map((cell) => cell.end)).toEqual([5, 4, 5])
  })

  it('en porcentaje cada pila llega a 1 y una suma 0 queda vacía', () => {
    const [a, b] = stackSeries([{ values: [1, 0] }, { values: [3, 0] }], 'percent')
    expect(a[0]).toEqual({ start: 0, end: 0.25 })
    expect(b[0]).toEqual({ start: 0.25, end: 1 })
    expect([a[1], b[1]]).toEqual([
      { start: 0, end: 0 },
      { start: 0, end: 0 },
    ])
  })

  it('las series más cortas completan con cero', () => {
    const [a, b] = stackSeries([{ values: [1] }, { values: [1, 2] }], 'absolute')
    expect(a).toHaveLength(2)
    expect(b[1]).toEqual({ start: 0, end: 2 })
  })
})

describe('axisScale', () => {
  it('incluye el cero cuando se pide y escala dentro del rango', () => {
    const axis = axisScale([5, 9], 10, 110, true)
    expect(axis.ticks[0]).toBe(0)
    expect(axis.y(axis.ticks[0])).toBe(110)
    expect(axis.y(axis.ticks[axis.ticks.length - 1])).toBe(10)
  })

  it('sin valores devuelve una escala válida', () => {
    const axis = axisScale([], 0, 100)
    expect(axis.ticks).toEqual([0, 1])
    expect(axis.y(0)).toBe(100)
  })
})

describe('polylineRuns', () => {
  it('parte la línea en tramos donde faltan puntos', () => {
    expect(polylineRuns([])).toEqual([])
    expect(polylineRuns([undefined, undefined])).toEqual([])
    expect(polylineRuns([{ x: 1, y: 2 }, { x: 3, y: 4 }, undefined, { x: 5, y: 6 }])).toEqual(['1,2 3,4', '5,6'])
  })
})

describe('magnitudes seguras', () => {
  beforeEach(() => resetChartWarnings())

  it('un valor finito pero fuera de rango no cuenta y avisa una sola vez', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    expect([isFiniteNumber(1e308), isFiniteNumber(-1e16), isFiniteNumber(MAX_MAGNITUDE), isFiniteNumber(-MAX_MAGNITUDE)]).toEqual([false, false, true, true])
    expect(warn).toHaveBeenCalledTimes(1)
    warn.mockRestore()
  })

  it('extent, stackSeries y axisScale ignoran los valores que desbordan', () => {
    expect(extent([1, 1e308, 3])).toEqual([1, 3])
    expect(stackSeries([{ values: [1e308, 2] }], 'absolute')[0]).toEqual([
      { start: 0, end: 0 },
      { start: 0, end: 2 },
    ])
    const scale = axisScale([-1e308, 1e308], 0, 100)
    expect(scale.ticks).toEqual([0, 1])
    expect(scale.ticks.every(Number.isFinite)).toBe(true)
  })

  it('niceTicks no devuelve NaN con rangos subnormales', () => {
    expect(niceTicks(0, 1e-320).every(Number.isFinite)).toBe(true)
    expect(niceTicks(0, 5e-324)).toEqual([0, 1])
    expect(niceTicks(-1e15, 1e15).every(Number.isFinite)).toBe(true)
  })

  it('warnChart no repite el mismo aviso', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    warnChart('uno')
    warnChart('uno')
    warnChart('dos')
    expect(warn).toHaveBeenCalledTimes(2)
    warn.mockRestore()
  })
})

describe('labelStep', () => {
  it('salta etiquetas cuando la zona es angosta y no falla con zonas inválidas', () => {
    expect([labelStep(56), labelStep(24), labelStep(10), labelStep(0), labelStep(Number.NaN)]).toEqual([1, 3, 6, 1, 1])
  })
})
