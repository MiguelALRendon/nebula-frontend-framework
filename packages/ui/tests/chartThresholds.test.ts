import { describe, expect, it } from 'vitest'
import { seriesColor } from '../src/utils/chartPalette'
import { activeThreshold, resolveThresholds } from '../src/utils/chartThresholds'

describe('resolveThresholds', () => {
  it('sin umbrales o con umbrales no finitos devuelve una lista vacía', () => {
    expect(resolveThresholds([], 0, 100)).toEqual([])
    expect(resolveThresholds([{ upTo: Number.NaN, label: 'a' }], 0, 100)).toEqual([])
  })

  it('ordena, encadena los tramos y recorta al dominio', () => {
    const list = resolveThresholds(
      [
        { upTo: 150, label: 'Alto' },
        { upTo: 40, label: 'Bajo' },
        { upTo: 80, label: 'Medio' },
      ],
      0,
      100,
    )
    expect(list.map((item) => [item.label, item.from, item.to])).toEqual([
      ['Bajo', 0, 40],
      ['Medio', 40, 80],
      ['Alto', 80, 100],
    ])
  })

  it('un umbral por debajo del mínimo no retrocede', () => {
    const [first] = resolveThresholds([{ upTo: -5, label: 'x' }], 0, 10)
    expect([first.from, first.to]).toEqual([0, 0])
  })

  it('el color propio manda, el sub-estado usa su tono y el resto cicla la paleta', () => {
    const [own, status, plain] = resolveThresholds(
      [
        { upTo: 1, label: 'a', color: 'rgb(1 2 3)', status: 'vencido' },
        { upTo: 2, label: 'b', status: 'vencido' },
        { upTo: 3, label: 'c' },
      ],
      0,
      3,
    )
    expect(own.color).toBe('rgb(1 2 3)')
    expect(status.color).toBe('var(--error-ic)')
    expect(status.icon).toBe('octagon-alert')
    expect(status.statusKey).toBe('nebula.status.vencido')
    expect(plain.color).toBe(seriesColor(2))
    expect(plain.icon).toBeUndefined()
  })

  it('un sub-estado desconocido o un color en blanco no lanzan', () => {
    const [item] = resolveThresholds([{ upTo: 1, label: 'a', status: 'no-existe', color: '  ' }], 0, 1)
    expect(item.color).toBe(seriesColor(0))
    expect(item.icon).toBeUndefined()
  })

  it('no modifica el arreglo recibido', () => {
    const input = [
      { upTo: 2, label: 'b' },
      { upTo: 1, label: 'a' },
    ]
    resolveThresholds(input, 0, 2)
    expect(input.map((item) => item.label)).toEqual(['b', 'a'])
  })
})

describe('activeThreshold', () => {
  const list = resolveThresholds(
    [
      { upTo: 40, label: 'Bajo' },
      { upTo: 80, label: 'Medio' },
    ],
    0,
    100,
  )

  it('elige el primer tramo que contiene el valor y el último si lo supera', () => {
    expect(activeThreshold(list, 40)?.label).toBe('Bajo')
    expect(activeThreshold(list, 41)?.label).toBe('Medio')
    expect(activeThreshold(list, 99)?.label).toBe('Medio')
    expect(activeThreshold([], 5)).toBeUndefined()
  })
})
