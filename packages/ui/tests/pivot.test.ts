import { describe, expect, it } from 'vitest'
import { buildPivot, PIVOT_AGGREGATES, type PivotAggregate } from '../src/utils/pivot'

const sales = [
  { year: 2026, month: 'Ene', region: 'Norte', amount: 10 },
  { year: 2026, month: 'Ene', region: 'Sur', amount: 20 },
  { year: 2026, month: 'Feb', region: 'Norte', amount: 30 },
  { year: 2026, month: 'Feb', region: 'Norte', amount: 40 },
  { year: 2027, month: 'Ene', region: 'Sur', amount: 50 },
  { year: 2027, month: 'Ene', region: 'Norte', amount: 60 },
]

function pivot(aggregate: PivotAggregate, extra: Record<string, unknown> = {}, rows: Record<string, unknown>[] = sales) {
  return buildPivot(rows, { rowFields: ['region'], colFields: ['month'], valueField: 'amount', aggregate, ...extra })
}

describe('buildPivot', () => {
  it('suma por celda, fila, columna y total general', () => {
    const result = pivot('sum')
    expect(result.rowHeads.map((head) => head.label)).toEqual(['Norte', 'Sur'])
    expect(result.colHeads.map((head) => head.label)).toEqual(['Ene', 'Feb'])
    expect(result.cells).toEqual([
      [70, 70],
      [70, null],
    ])
    expect(result.rowTotals).toEqual([140, 70])
    expect(result.colTotals).toEqual([140, 70])
    expect(result.grandTotal).toBe(210)
    expect(result.truncated).toBe(false)
  })

  it('cuenta las filas, incluso las sin valor numérico', () => {
    const rows = [...sales, { region: 'Norte', month: 'Ene', amount: 'no es número' }]
    const result = pivot('count', {}, rows)
    expect(result.cells[0][0]).toBe(3)
    expect(result.grandTotal).toBe(7)
  })

  it('promedia, y los totales son el promedio de las filas originales', () => {
    const result = pivot('avg')
    expect(result.cells).toEqual([
      [35, 35],
      [35, null],
    ])
    expect(result.rowTotals[0]).toBe((10 + 30 + 40 + 60) / 4)
    expect(result.colTotals[0]).toBe((10 + 20 + 50 + 60) / 4)
    expect(result.grandTotal).toBe(35)
  })

  it('calcula mínimo y máximo sobre las filas originales', () => {
    const lowest = pivot('min')
    const highest = pivot('max')
    expect(lowest.cells).toEqual([
      [10, 30],
      [20, null],
    ])
    expect(lowest.rowTotals).toEqual([10, 20])
    expect(lowest.grandTotal).toBe(10)
    expect(highest.cells).toEqual([
      [60, 40],
      [50, null],
    ])
    expect(highest.colTotals).toEqual([60, 40])
    expect(highest.grandTotal).toBe(60)
  })

  it('aplana varios campos de columna en una sola cabecera', () => {
    const result = pivot('sum', { colFields: ['year', 'month'] })
    expect(result.colHeads.map((head) => head.label)).toEqual(['2026 / Ene', '2026 / Feb', '2027 / Ene'])
    expect(result.colHeads[0].values).toEqual(['2026', 'Ene'])
  })

  it('con varios campos de fila forma una fila por combinación', () => {
    const result = pivot('sum', { rowFields: ['region', 'year'], colFields: [] })
    expect(result.rowHeads.map((head) => head.label)).toEqual(['Norte / 2026', 'Sur / 2026', 'Sur / 2027', 'Norte / 2027'])
    expect(result.colHeads).toEqual([])
    expect(result.cells).toEqual([[], [], [], []])
    expect(result.rowTotals).toEqual([80, 20, 50, 60])
    expect(result.grandTotal).toBe(210)
  })

  it('sin campos de fila agrupa todo en una sola fila', () => {
    const result = pivot('sum', { rowFields: [] })
    expect(result.rowHeads).toHaveLength(1)
    expect(result.rowHeads[0].label).toBe('')
    expect(result.rowTotals).toEqual([210])
  })

  it.each(PIVOT_AGGREGATES)('un conjunto vacío no produce Infinity ni NaN con %s', (aggregate) => {
    const result = pivot(aggregate, {}, [])
    expect(result.rowHeads).toEqual([])
    expect(result.colHeads).toEqual([])
    expect(result.cells).toEqual([])
    expect(result.colTotals).toEqual([])
    expect(result.grandTotal).toBe(aggregate === 'sum' || aggregate === 'count' ? 0 : null)
  })

  it.each(['sum', 'avg', 'min', 'max'] as const)('ignora valores no finitos con %s y no inventa un valor si no queda ninguno', (aggregate) => {
    const rows = [
      { region: 'A', month: 'x', amount: NaN },
      { region: 'A', month: 'x', amount: Infinity },
      { region: 'A', month: 'x', amount: '' },
      { region: 'A', month: 'x', amount: null },
      { region: 'A', month: 'x' },
    ]
    const result = pivot(aggregate, {}, rows)
    const expected = aggregate === 'sum' ? 0 : null
    expect(result.cells).toEqual([[expected]])
    expect(result.grandTotal).toBe(expected)
  })

  it('acepta números escritos como texto y descarta el texto con espacios vacíos', () => {
    const rows = [
      { region: 'A', month: 'x', amount: ' 4.5 ' },
      { region: 'A', month: 'x', amount: '   ' },
      { region: 'A', month: 'x', amount: 'abc' },
    ]
    expect(pivot('sum', {}, rows).grandTotal).toBe(4.5)
    expect(pivot('count', {}, rows).grandTotal).toBe(3)
  })

  it('distingue valores nulos de texto vacío y conserva el orden de aparición', () => {
    const rows = [
      { region: null, month: 'x', amount: 1 },
      { region: '', month: 'x', amount: 2 },
      { region: undefined, month: 'x', amount: 4 },
    ]
    const result = pivot('sum', {}, rows)
    expect(result.rowHeads).toHaveLength(2)
    expect(result.rowTotals).toEqual([5, 2])
  })

  it('no confunde dos combinaciones cuyos textos se parecen', () => {
    const rows = [
      { a: 'x,y', b: 'z', amount: 1 },
      { a: 'x', b: 'y,z', amount: 2 },
    ]
    const result = buildPivot(rows, { rowFields: ['a', 'b'], colFields: [], valueField: 'amount', aggregate: 'sum' })
    expect(result.rowHeads).toHaveLength(2)
  })

  it('limita las columnas y avisa, pero los totales siguen siendo de todas las filas', () => {
    const rows = Array.from({ length: 10 }, (_, index) => ({ region: 'A', month: `m${index}`, amount: 1 }))
    const result = pivot('sum', { maxColumns: 3 }, rows)
    expect(result.colHeads).toHaveLength(3)
    expect(result.cells[0]).toHaveLength(3)
    expect(result.colTotals).toHaveLength(3)
    expect(result.truncated).toBe(true)
    expect(result.grandTotal).toBe(10)
    expect(result.rowTotals).toEqual([10])
  })

  it('un límite negativo no deja columnas y se marca como truncado', () => {
    const result = pivot('sum', { maxColumns: -4 })
    expect(result.colHeads).toEqual([])
    expect(result.truncated).toBe(true)
  })

  it('procesa 100 000 filas', () => {
    const rows = Array.from({ length: 100_000 }, (_, index) => ({ region: `r${index % 50}`, month: `m${index % 12}`, amount: 1 }))
    const result = pivot('sum', {}, rows)
    expect(result.rowHeads).toHaveLength(50)
    expect(result.colHeads).toHaveLength(12)
    expect(result.grandTotal).toBe(100_000)
  })
})

describe('buildPivot sin números y filas hostiles', () => {
  it.each(['avg', 'min', 'max'] as const)('%s sin valores numéricos da null', (aggregate) => {
    const result = pivot(aggregate, {}, [{ region: 'Norte', month: 'Ene', amount: 'x' }])
    expect(result.cells).toEqual([[null]])
    expect(result.rowTotals).toEqual([null])
    expect(result.colTotals).toEqual([null])
    expect(result.grandTotal).toBeNull()
  })

  it('ignora filas null, undefined y no objeto', () => {
    const result = pivot('sum', {}, [null as never, undefined as never, 5 as never, ...sales])
    expect(result.grandTotal).toBe(210)
  })
})
